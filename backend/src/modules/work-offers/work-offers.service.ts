import { Injectable } from '@nestjs/common';
import { Prisma, WageType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AppError } from '../../common/app-error';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateWorkOfferDto } from './dto/create-work-offer.dto';
import { RespondWorkOfferDto } from './dto/respond-work-offer.dto';

const OFFER_INCLUDE = {
  application: {
    select: {
      id: true,
      status: true,
      workerProfile: { select: { userId: true, profession: true, user: { select: { fullName: true } } } },
      job: {
        select: {
          id: true,
          title: true,
          businessProfile: { select: { businessName: true, userId: true } },
        },
      },
    },
  },
} as const;

@Injectable()
export class WorkOffersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  // ─── Resolve employer's business profile ─────────────────────────────────
  private async resolveEmployerProfile(userId: string) {
    const profile = await this.prisma.businessProfile.findUnique({ where: { userId }, select: { id: true } });
    if (!profile) throw new AppError('NO_BUSINESS_PROFILE', 'Create a business profile first.', 403);
    return profile;
  }

  // ─── Resolve worker's profile ────────────────────────────────────────────
  private async resolveWorkerProfile(userId: string) {
    const profile = await this.prisma.workerProfile.findUnique({ where: { userId }, select: { id: true } });
    if (!profile) throw new AppError('NO_WORKER_PROFILE', 'Worker profile not found.', 403);
    return profile;
  }

  // ─── Employer: create work offer ─────────────────────────────────────────
  async create(employerUserId: string, dto: CreateWorkOfferDto) {
    const employerProfile = await this.resolveEmployerProfile(employerUserId);

    const application = await this.prisma.application.findUnique({
      where: { id: dto.applicationId },
      include: {
        workerProfile: { select: { userId: true } },
        job: { include: { businessProfile: { select: { id: true, userId: true, businessName: true } } } },
      },
    });

    if (!application) throw new AppError('NOT_FOUND', 'Application not found.', 404);
    if (application.job.businessProfile.id !== employerProfile.id) {
      throw new AppError('FORBIDDEN', 'You do not own the job this application belongs to.', 403);
    }
    if (['withdrawn', 'rejected'].includes(application.status)) {
      throw new AppError('INVALID_STATE', 'Cannot send a work offer to a withdrawn or rejected application.', 422);
    }

    const workerId = application.workerProfile.userId;

    const offer = await this.prisma.workOffer.create({
      data: {
        applicationId: dto.applicationId,
        employerId: employerUserId,
        workerId,
        jobId: application.jobId,
        title: dto.title.trim(),
        description: dto.description.trim(),
        proposedWage: new Prisma.Decimal(dto.proposedWage),
        wageType: dto.wageType as WageType,
        workLocation: dto.workLocation.trim(),
        workDate: new Date(dto.workDate),
        workEndDate: dto.workEndDate ? new Date(dto.workEndDate) : null,
        workHours: dto.workHours ?? null,
        additionalInstructions: dto.additionalInstructions?.trim() || null,
        expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
        status: 'pending',
      },
      include: OFFER_INCLUDE,
    });

    // Notify worker.
    await this.notifications.create({
      userId: workerId,
      title: 'New work offer',
      body: `${application.job.businessProfile.businessName ?? 'An employer'} sent you a work offer for "${offer.title}".`,
      type: 'new_work_offer',
      resourceId: offer.id,
    });

    return offer;
  }

  // ─── Employer: list their offers ─────────────────────────────────────────
  async listForEmployer(employerUserId: string) {
    return this.prisma.workOffer.findMany({
      where: { employerId: employerUserId },
      include: OFFER_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
  }

  // ─── Employer: get one of their offers ───────────────────────────────────
  async getOneForEmployer(offerId: string, employerUserId: string) {
    const offer = await this.prisma.workOffer.findUnique({ where: { id: offerId }, include: OFFER_INCLUDE });
    if (!offer) throw new AppError('NOT_FOUND', 'Work offer not found.', 404);
    if (offer.employerId !== employerUserId) throw new AppError('FORBIDDEN', 'You do not own this offer.', 403);
    return offer;
  }

  // ─── Employer: cancel a pending offer ────────────────────────────────────
  async cancel(offerId: string, employerUserId: string) {
    const offer = await this.getOneForEmployer(offerId, employerUserId);
    if (offer.status !== 'pending') {
      throw new AppError('INVALID_STATE', 'Only pending offers can be cancelled.', 422);
    }
    const updated = await this.prisma.workOffer.update({
      where: { id: offerId },
      data: { status: 'cancelled' },
      include: OFFER_INCLUDE,
    });
    await this.notifications.create({
      userId: offer.workerId,
      title: 'Work offer cancelled',
      body: `The offer "${offer.title}" has been cancelled by the employer.`,
      type: 'work_offer_cancelled',
      resourceId: offerId,
    });
    return updated;
  }

  // ─── Worker: list their offers ────────────────────────────────────────────
  async listForWorker(workerUserId: string) {
    return this.prisma.workOffer.findMany({
      where: { workerId: workerUserId },
      include: OFFER_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
  }

  // ─── Worker: get one of their offers ─────────────────────────────────────
  async getOneForWorker(offerId: string, workerUserId: string) {
    const offer = await this.prisma.workOffer.findUnique({ where: { id: offerId }, include: OFFER_INCLUDE });
    if (!offer) throw new AppError('NOT_FOUND', 'Work offer not found.', 404);
    if (offer.workerId !== workerUserId) throw new AppError('FORBIDDEN', 'This offer does not belong to you.', 403);
    return offer;
  }

  // ─── Worker: respond (accept / decline) ──────────────────────────────────
  async respond(offerId: string, workerUserId: string, dto: RespondWorkOfferDto) {
    const offer = await this.getOneForWorker(offerId, workerUserId);

    if (offer.status !== 'pending') {
      throw new AppError('INVALID_STATE', 'Only pending offers can be accepted or declined.', 422);
    }
    if (offer.expiresAt && offer.expiresAt < new Date()) {
      // Auto-expire and block.
      await this.prisma.workOffer.update({ where: { id: offerId }, data: { status: 'expired' } });
      throw new AppError('OFFER_EXPIRED', 'This offer has expired.', 422);
    }

    if (dto.response === 'declined') {
      const updated = await this.prisma.workOffer.update({
        where: { id: offerId },
        data: { status: 'declined' },
        include: OFFER_INCLUDE,
      });
      await this.notifications.create({
        userId: offer.employerId,
        title: 'Work offer declined',
        body: `Your offer "${offer.title}" was declined.`,
        type: 'work_offer_declined',
        resourceId: offerId,
      });
      return { offer: updated, assignment: null };
    }

    // Accept — create work assignment in a transaction.
    const result = await this.prisma.$transaction(async (tx) => {
      // Double-check for a duplicate assignment inside the transaction.
      const existingAssignment = await tx.workAssignment.findUnique({ where: { workOfferId: offerId } });
      if (existingAssignment) throw new AppError('DUPLICATE_ASSIGNMENT', 'An assignment already exists for this offer.', 409);

      const updatedOffer = await tx.workOffer.update({
        where: { id: offerId },
        data: { status: 'accepted' },
        include: OFFER_INCLUDE,
      });

      const assignment = await tx.workAssignment.create({
        data: {
          workOfferId: offerId,
          applicationId: offer.applicationId,
          employerId: offer.employerId,
          workerId: offer.workerId,
          jobId: offer.jobId,
          agreedWage: offer.proposedWage,
          wageType: offer.wageType,
          workLocation: offer.workLocation,
          startDate: offer.workDate,
          endDate: offer.workEndDate,
          status: 'confirmed',
        },
      });

      return { offer: updatedOffer, assignment };
    });

    // Notifications for both parties.
    await this.notifications.create({
      userId: offer.employerId,
      title: 'Work offer accepted!',
      body: `Your offer "${offer.title}" was accepted. Work assignment confirmed.`,
      type: 'work_offer_accepted',
      resourceId: result.assignment.id,
    });
    await this.notifications.create({
      userId: offer.workerId,
      title: 'Work confirmed!',
      body: `Your work assignment for "${offer.title}" is confirmed.`,
      type: 'assignment_confirmed',
      resourceId: result.assignment.id,
    });

    return result;
  }
}
