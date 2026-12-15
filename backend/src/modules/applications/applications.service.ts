import { Injectable } from '@nestjs/common';
import { ApplicationStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AppError } from '../../common/app-error';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationStatusDto, EMPLOYER_ALLOWED_STATUSES } from './dto/update-status.dto';
import { QueryApplicationsDto } from './dto/query-applications.dto';

const WORKER_PROFILE_SELECT = {
  id: true,
  userId: true,
  profession: true,
  experienceYears: true,
  headline: true,
  profileImageUrl: true,
  preferredLocation: true,
  workerSkills: { select: { skillName: true, proficiencyLevel: true } },
  workExperiences: {
    select: { jobTitle: true, companyName: true, startDate: true, endDate: true, currentlyWorking: true },
    orderBy: { startDate: 'desc' as const },
    take: 3,
  },
  educations: { select: { qualification: true, institutionName: true, completionYear: true } },
  user: { select: { fullName: true, phoneNumber: true, email: true, city: true } },
};

const APPLICATION_INCLUDE = {
  job: {
    select: {
      id: true, title: true, city: true, state: true, employmentType: true,
      status: true, businessProfile: { select: { id: true, businessName: true, city: true } },
    },
  },
  workerProfile: { select: WORKER_PROFILE_SELECT },
  statusHistory: { orderBy: { createdAt: 'asc' as const } },
} as const;

@Injectable()
export class ApplicationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  // ─── Helper: resolve the WorkerProfile for a user ────────────────────────────
  private async resolveWorkerProfile(userId: string) {
    const profile = await this.prisma.workerProfile.findUnique({
      where: { userId },
      select: { id: true, userId: true },
    });
    if (!profile) {
      throw new AppError('NO_WORKER_PROFILE', 'Create a worker profile before applying for jobs.', 403);
    }
    return profile;
  }

  // ─── Helper: resolve employer's BusinessProfile ───────────────────────────────
  private async resolveBusinessProfile(userId: string) {
    const profile = await this.prisma.businessProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!profile) {
      throw new AppError('NO_BUSINESS_PROFILE', 'No employer profile found.', 403);
    }
    return profile;
  }

  // ─── Helper: ownership check on application (worker side) ────────────────────
  private async resolveOwnedApplication(applicationId: string, userId: string) {
    const workerProfile = await this.resolveWorkerProfile(userId);
    const application = await this.prisma.application.findUnique({
      where: { id: applicationId },
      include: APPLICATION_INCLUDE,
    });
    if (!application) throw new AppError('NOT_FOUND', 'Application not found.', 404);
    if (application.workerProfileId !== workerProfile.id) {
      throw new AppError('FORBIDDEN', 'This application does not belong to your account.', 403);
    }
    return application;
  }

  // ─── Helper: ownership check on application (employer side) ──────────────────
  private async resolveEmployerApplication(applicationId: string, userId: string) {
    const businessProfile = await this.resolveBusinessProfile(userId);
    const application = await this.prisma.application.findUnique({
      where: { id: applicationId },
      include: APPLICATION_INCLUDE,
    });
    if (!application) throw new AppError('NOT_FOUND', 'Application not found.', 404);
    // Verify the job belongs to this employer.
    const job = await this.prisma.job.findUnique({
      where: { id: application.jobId },
      select: { businessProfileId: true },
    });
    if (!job || job.businessProfileId !== businessProfile.id) {
      throw new AppError('FORBIDDEN', 'You do not own the job this application belongs to.', 403);
    }
    return application;
  }

  // ─── Helper: append a status history record inside a transaction ──────────────
  private historyCreate(
    tx: Prisma.TransactionClient,
    applicationId: string,
    previousStatus: ApplicationStatus | null,
    newStatus: ApplicationStatus,
    changedBy: string,
    note?: string,
  ) {
    return tx.applicationStatusHistory.create({
      data: {
        applicationId,
        previousStatus: previousStatus ?? undefined,
        newStatus,
        changedBy,
        note: note ?? null,
      },
    });
  }

  // ─── Worker: submit application ───────────────────────────────────────────────
  async submit(userId: string, dto: CreateApplicationDto) {
    const workerProfile = await this.resolveWorkerProfile(userId);

    // Verify the job is published.
    const job = await this.prisma.job.findUnique({
      where: { id: dto.jobId },
      include: {
        businessProfile: { select: { userId: true, businessName: true } },
      },
    });
    if (!job) throw new AppError('NOT_FOUND', 'Job not found.', 404);
    if (job.status !== 'published') {
      throw new AppError('JOB_NOT_AVAILABLE', 'This job is no longer accepting applications.', 422);
    }

    // Check for duplicate.
    const existing = await this.prisma.application.findUnique({
      where: { jobId_workerProfileId: { jobId: dto.jobId, workerProfileId: workerProfile.id } },
    });
    if (existing) {
      throw new AppError('DUPLICATE_APPLICATION', 'You have already applied for this job.', 409);
    }

    const application = await this.prisma.$transaction(async (tx) => {
      const app = await tx.application.create({
        data: {
          jobId: dto.jobId,
          workerProfileId: workerProfile.id,
          status: 'pending',
          resumeUrl: dto.resumeUrl ?? null,
          coverLetter: dto.coverLetter?.trim() || null,
          additionalInfo: dto.additionalInfo?.trim() || null,
        },
        include: APPLICATION_INCLUDE,
      });
      await this.historyCreate(tx, app.id, null, 'pending', userId);
      return app;
    });

    // Notify the employer.
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { fullName: true },
    });
    if (job.businessProfile.userId) {
      await this.notifications.create({
        userId: job.businessProfile.userId,
        title: 'New application received',
        body: `${user?.fullName ?? 'A worker'} applied for "${job.title}".`,
        type: 'new_application',
        resourceId: application.id,
      });
    }

    return application;
  }

  // ─── Worker: list own applications ───────────────────────────────────────────
  async getMyApplications(userId: string, query: QueryApplicationsDto) {
    const workerProfile = await this.resolveWorkerProfile(userId);
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.ApplicationWhereInput = {
      workerProfileId: workerProfile.id,
      ...(query.status ? { status: query.status as ApplicationStatus } : {}),
    };

    const [total, applications] = await Promise.all([
      this.prisma.application.count({ where }),
      this.prisma.application.findMany({
        where,
        include: APPLICATION_INCLUDE,
        orderBy: { appliedAt: 'desc' },
        skip,
        take: limit,
      }),
    ]);

    return { applications, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  // ─── Worker: get own application detail ───────────────────────────────────────
  async getMyApplicationById(applicationId: string, userId: string) {
    return this.resolveOwnedApplication(applicationId, userId);
  }

  // ─── Worker: withdraw application ────────────────────────────────────────────
  async withdraw(applicationId: string, userId: string) {
    const application = await this.resolveOwnedApplication(applicationId, userId);
    if (!['pending', 'under_review'].includes(application.status)) {
      throw new AppError(
        'CANNOT_WITHDRAW',
        'Applications that have been shortlisted, accepted, or rejected cannot be withdrawn.',
        422,
      );
    }
    if (application.status === 'withdrawn') {
      throw new AppError('ALREADY_WITHDRAWN', 'This application has already been withdrawn.', 422);
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const app = await tx.application.update({
        where: { id: applicationId },
        data: { status: 'withdrawn' },
        include: APPLICATION_INCLUDE,
      });
      await this.historyCreate(tx, applicationId, application.status as ApplicationStatus, 'withdrawn', userId);
      return app;
    });

    // Notify employer.
    const job = await this.prisma.job.findUnique({
      where: { id: application.jobId },
      include: { businessProfile: { select: { userId: true } } },
    });
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: { fullName: true } });
    if (job?.businessProfile.userId) {
      await this.notifications.create({
        userId: job.businessProfile.userId,
        title: 'Application withdrawn',
        body: `${user?.fullName ?? 'A worker'} withdrew their application for "${job.title}".`,
        type: 'application_withdrawn',
        resourceId: applicationId,
      });
    }

    return updated;
  }

  // ─── Employer: list all applications across owned jobs ────────────────────────
  async getEmployerApplications(userId: string, query: QueryApplicationsDto) {
    const businessProfile = await this.resolveBusinessProfile(userId);
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.ApplicationWhereInput = {
      job: { businessProfileId: businessProfile.id },
      ...(query.status ? { status: query.status as ApplicationStatus } : {}),
      ...(query.search
        ? {
            workerProfile: {
              OR: [
                { user: { fullName: { contains: query.search, mode: 'insensitive' } } },
                { workerSkills: { some: { skillName: { contains: query.search, mode: 'insensitive' } } } },
              ],
            },
          }
        : {}),
    };

    const [total, applications] = await Promise.all([
      this.prisma.application.count({ where }),
      this.prisma.application.findMany({
        where,
        include: APPLICATION_INCLUDE,
        orderBy: { appliedAt: 'desc' },
        skip,
        take: limit,
      }),
    ]);

    return { applications, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  // ─── Employer: list applicants for a specific job ─────────────────────────────
  async getJobApplicants(jobId: string, userId: string, query: QueryApplicationsDto) {
    const businessProfile = await this.resolveBusinessProfile(userId);

    // Verify the job belongs to this employer.
    const job = await this.prisma.job.findUnique({
      where: { id: jobId },
      select: { businessProfileId: true, title: true },
    });
    if (!job) throw new AppError('NOT_FOUND', 'Job not found.', 404);
    if (job.businessProfileId !== businessProfile.id) {
      throw new AppError('FORBIDDEN', 'You do not own this job.', 403);
    }

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.ApplicationWhereInput = {
      jobId,
      ...(query.status ? { status: query.status as ApplicationStatus } : {}),
      ...(query.search
        ? {
            workerProfile: {
              OR: [
                { user: { fullName: { contains: query.search, mode: 'insensitive' } } },
                { workerSkills: { some: { skillName: { contains: query.search, mode: 'insensitive' } } } },
              ],
            },
          }
        : {}),
    };

    const [total, applications] = await Promise.all([
      this.prisma.application.count({ where }),
      this.prisma.application.findMany({
        where,
        include: APPLICATION_INCLUDE,
        orderBy: { appliedAt: 'desc' },
        skip,
        take: limit,
      }),
    ]);

    return { job, applications, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  // ─── Employer: get single application detail ──────────────────────────────────
  async getEmployerApplicationById(applicationId: string, userId: string) {
    return this.resolveEmployerApplication(applicationId, userId);
  }

  // ─── Employer: update application status ─────────────────────────────────────
  async updateStatus(applicationId: string, userId: string, dto: UpdateApplicationStatusDto) {
    const application = await this.resolveEmployerApplication(applicationId, userId);

    if (!EMPLOYER_ALLOWED_STATUSES.includes(dto.status)) {
      throw new AppError('INVALID_STATUS', 'Invalid status value.', 422);
    }
    if (application.status === 'withdrawn') {
      throw new AppError('WITHDRAWN', 'Cannot update a withdrawn application.', 422);
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const app = await tx.application.update({
        where: { id: applicationId },
        data: { status: dto.status as ApplicationStatus },
        include: APPLICATION_INCLUDE,
      });
      await this.historyCreate(
        tx,
        applicationId,
        application.status as ApplicationStatus,
        dto.status as ApplicationStatus,
        userId,
        dto.note,
      );
      return app;
    });

    // Notify the worker.
    const statusMessages: Record<string, string> = {
      under_review: 'Your application is now under review.',
      shortlisted: 'Congratulations! You have been shortlisted.',
      accepted: 'Congratulations! Your application has been accepted.',
      rejected: 'Your application was not taken forward this time.',
    };
    // We need the userId from the workerProfile relation.
    const workerProfileUser = await this.prisma.workerProfile.findUnique({
      where: { id: application.workerProfileId },
      select: { userId: true },
    });
    if (workerProfileUser && statusMessages[dto.status]) {
      await this.notifications.create({
        userId: workerProfileUser.userId,
        title: 'Application update',
        body: `${statusMessages[dto.status]} (${application.job.title})`,
        type: 'application_status_changed',
        resourceId: applicationId,
      });
    }

    return updated;
  }

  // ─── Employer: stats for dashboard ───────────────────────────────────────────
  async getEmployerApplicationStats(userId: string) {
    const businessProfile = await this.resolveBusinessProfile(userId);
    const counts = await this.prisma.application.groupBy({
      by: ['status'],
      where: { job: { businessProfileId: businessProfile.id } },
      _count: { id: true },
    });
    const result: Record<string, number> = {
      total: 0, pending: 0, under_review: 0, shortlisted: 0, rejected: 0, accepted: 0,
    };
    for (const row of counts) {
      result[row.status] = row._count.id;
      result.total += row._count.id;
    }
    return result;
  }
}
