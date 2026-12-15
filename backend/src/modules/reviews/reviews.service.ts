import { Injectable } from '@nestjs/common';
import { ReviewerRole, ReviewReportStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AppError } from '../../common/app-error';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { ReportReviewDto, UpdateReportStatusDto } from './dto/report-review.dto';
import { RespondReviewDto } from './dto/respond-review.dto';

const REVIEW_INCLUDE = {
  assignment: {
    select: {
      id: true,
      workerId: true,
      employerId: true,
      status: true,
      workOffer: { select: { title: true } },
      job: { select: { title: true, businessProfile: { select: { businessName: true } } } },
    },
  },
  response: true,
  report: { select: { id: true, status: true, reason: true } },
} as const;

@Injectable()
export class ReviewsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  // ─── Determine reviewer role from userId and assignment ───────────────────
  private resolveRole(assignment: { workerId: string; employerId: string }, userId: string): ReviewerRole {
    if (userId === assignment.workerId) return 'worker';
    if (userId === assignment.employerId) return 'employer';
    throw new AppError('FORBIDDEN', 'You are not a participant in this assignment.', 403);
  }

  // ─── Submit a review ──────────────────────────────────────────────────────
  async createReview(userId: string, dto: CreateReviewDto) {
    const assignment = await this.prisma.workAssignment.findUnique({
      where: { id: dto.assignmentId },
    });
    if (!assignment) throw new AppError('NOT_FOUND', 'Assignment not found.', 404);
    if (assignment.status !== 'completed') {
      throw new AppError('INVALID_STATE', 'Reviews can only be submitted for completed assignments.', 422);
    }

    const reviewerRole = this.resolveRole(assignment, userId);
    const revieweeId = reviewerRole === 'worker' ? assignment.employerId : assignment.workerId;

    // Duplicate check — the unique constraint handles the DB level, but we give a nicer error.
    const existing = await this.prisma.review.findUnique({
      where: { assignmentId_reviewerId: { assignmentId: dto.assignmentId, reviewerId: userId } },
    });
    if (existing) {
      throw new AppError('DUPLICATE_REVIEW', 'You have already reviewed this assignment.', 409);
    }

    const review = await this.prisma.review.create({
      data: {
        assignmentId: dto.assignmentId,
        reviewerId: userId,
        revieweeId,
        rating: dto.rating,
        reviewText: dto.reviewText?.trim() || null,
        reviewerRole,
      },
      include: REVIEW_INCLUDE,
    });

    // Notify the reviewee.
    const reviewer = await this.prisma.user.findUnique({ where: { id: userId }, select: { fullName: true } });
    await this.notifications.create({
      userId: revieweeId,
      title: 'New review received',
      body: `${reviewer?.fullName ?? 'Someone'} rated you ${dto.rating} star${dto.rating === 1 ? '' : 's'}.`,
      type: 'new_review_received',
      resourceId: review.id,
    });

    return review;
  }

  // ─── List reviews received by a user ─────────────────────────────────────
  async getReceivedReviews(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [total, reviews] = await Promise.all([
      this.prisma.review.count({ where: { revieweeId: userId } }),
      this.prisma.review.findMany({
        where: { revieweeId: userId },
        include: REVIEW_INCLUDE,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
    ]);
    return { reviews, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  // ─── List reviews given by a user ────────────────────────────────────────
  async getGivenReviews(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [total, reviews] = await Promise.all([
      this.prisma.review.count({ where: { reviewerId: userId } }),
      this.prisma.review.findMany({
        where: { reviewerId: userId },
        include: REVIEW_INCLUDE,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
    ]);
    return { reviews, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  // ─── Single review detail ─────────────────────────────────────────────────
  async getReviewById(reviewId: string) {
    const review = await this.prisma.review.findUnique({ where: { id: reviewId }, include: REVIEW_INCLUDE });
    if (!review) throw new AppError('NOT_FOUND', 'Review not found.', 404);
    return review;
  }

  // ─── Edit a review (only the reviewer, only within 48 hours) ─────────────
  async updateReview(reviewId: string, userId: string, data: { rating?: number; reviewText?: string }) {
    const review = await this.prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) throw new AppError('NOT_FOUND', 'Review not found.', 404);
    if (review.reviewerId !== userId) throw new AppError('FORBIDDEN', 'You cannot edit this review.', 403);

    const ageHours = (Date.now() - review.createdAt.getTime()) / 3_600_000;
    if (ageHours > 48) throw new AppError('TOO_LATE', 'Reviews can only be edited within 48 hours of submission.', 422);

    if (data.rating !== undefined && (data.rating < 1 || data.rating > 5)) {
      throw new AppError('INVALID_RATING', 'Rating must be between 1 and 5.', 422);
    }

    return this.prisma.review.update({
      where: { id: reviewId },
      data: {
        ...(data.rating !== undefined ? { rating: data.rating } : {}),
        ...(data.reviewText !== undefined ? { reviewText: data.reviewText.trim() || null } : {}),
      },
      include: REVIEW_INCLUDE,
    });
  }

  // ─── Delete a review (only the reviewer, only within 48 hours) ───────────
  async deleteReview(reviewId: string, userId: string) {
    const review = await this.prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) throw new AppError('NOT_FOUND', 'Review not found.', 404);
    if (review.reviewerId !== userId) throw new AppError('FORBIDDEN', 'You cannot delete this review.', 403);
    const ageHours = (Date.now() - review.createdAt.getTime()) / 3_600_000;
    if (ageHours > 48) throw new AppError('TOO_LATE', 'Reviews can only be deleted within 48 hours.', 422);
    await this.prisma.review.delete({ where: { id: reviewId } });
    return { deleted: true };
  }

  // ─── Report a review ─────────────────────────────────────────────────────
  async reportReview(reviewId: string, userId: string, dto: ReportReviewDto) {
    const review = await this.prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) throw new AppError('NOT_FOUND', 'Review not found.', 404);
    if (review.reviewerId === userId) throw new AppError('INVALID', 'You cannot report your own review.', 422);

    const existing = await this.prisma.reviewReport.findUnique({ where: { reviewId } });
    if (existing) throw new AppError('DUPLICATE_REPORT', 'This review has already been reported.', 409);

    const report = await this.prisma.reviewReport.create({
      data: {
        reviewId,
        reportedBy: userId,
        reason: dto.reason,
        description: dto.description?.trim() || null,
        status: 'PENDING',
      },
    });
    return report;
  }

  // ─── Respond to a review (by the reviewee only) ───────────────────────────
  async respondToReview(reviewId: string, userId: string, dto: RespondReviewDto) {
    const review = await this.prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) throw new AppError('NOT_FOUND', 'Review not found.', 404);
    if (review.revieweeId !== userId) throw new AppError('FORBIDDEN', 'You can only respond to reviews about you.', 403);

    const response = await this.prisma.reviewResponse.upsert({
      where: { reviewId },
      create: { reviewId, userId, response: dto.response.trim() },
      update: { response: dto.response.trim() },
    });

    // Notify the reviewer.
    const responder = await this.prisma.user.findUnique({ where: { id: userId }, select: { fullName: true } });
    await this.notifications.create({
      userId: review.reviewerId,
      title: 'Response to your review',
      body: `${responder?.fullName ?? 'Someone'} responded to your review.`,
      type: 'review_response_received',
      resourceId: reviewId,
    });

    return response;
  }

  // ─── Reputation stats for a user ─────────────────────────────────────────
  async getReputationStats(userId: string) {
    const reviews = await this.prisma.review.findMany({
      where: { revieweeId: userId },
      select: { rating: true },
    });

    const total = reviews.length;
    if (total === 0) {
      return {
        averageRating: null,
        totalReviews: 0,
        distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
      };
    }

    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } as Record<number, number>;
    for (const r of reviews) distribution[r.rating] = (distribution[r.rating] ?? 0) + 1;

    return {
      averageRating: Math.round((sum / total) * 10) / 10,
      totalReviews: total,
      distribution,
    };
  }

  // ─── Assignments eligible for review (completed, not yet reviewed) ────────
  async getEligibleAssignments(userId: string) {
    const completed = await this.prisma.workAssignment.findMany({
      where: {
        status: 'completed',
        OR: [{ workerId: userId }, { employerId: userId }],
      },
      include: {
        workOffer: { select: { title: true } },
        job: { select: { title: true, businessProfile: { select: { businessName: true } } } },
        reviews: { select: { reviewerId: true } },
      },
    });

    // Filter out assignments where the user has already reviewed.
    return completed.filter(
      (a) => !a.reviews.some((r) => r.reviewerId === userId),
    );
  }

  // ─── Admin: get all reported reviews ─────────────────────────────────────
  async getReportedReviews(status?: string) {
    return this.prisma.reviewReport.findMany({
      where: status ? { status: status as ReviewReportStatus } : undefined,
      include: {
        review: { include: REVIEW_INCLUDE },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // ─── Admin: update report status ─────────────────────────────────────────
  async updateReportStatus(reportId: string, dto: UpdateReportStatusDto) {
    const report = await this.prisma.reviewReport.findUnique({ where: { id: reportId } });
    if (!report) throw new AppError('NOT_FOUND', 'Report not found.', 404);
    return this.prisma.reviewReport.update({
      where: { id: reportId },
      data: {
        status: dto.status as ReviewReportStatus,
        adminNote: dto.adminNote?.trim() || null,
      },
      include: { review: { include: REVIEW_INCLUDE } },
    });
  }

  // ─── Admin: delete a review (after moderation) ───────────────────────────
  async adminDeleteReview(reviewId: string) {
    const review = await this.prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) throw new AppError('NOT_FOUND', 'Review not found.', 404);
    await this.prisma.review.delete({ where: { id: reviewId } });
    return { deleted: true };
  }
}
