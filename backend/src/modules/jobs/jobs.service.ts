import { Injectable } from '@nestjs/common';
import { Prisma, JobStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AppError } from '../../common/app-error';
import { CreateJobDto } from './dto/create-job.dto';
import { UpdateJobDto } from './dto/update-job.dto';
import { QueryJobsDto } from './dto/query-jobs.dto';

// Fields included whenever a full job is returned.
const JOB_INCLUDE = {
  businessProfile: {
    select: {
      id: true,
      businessName: true,
      businessCategory: true,
      city: true,
      state: true,
    },
  },
} as const;

@Injectable()
export class JobsService {
  constructor(private readonly prisma: PrismaService) {}

  // ─── Helper: resolve the BusinessProfile for a user ──────────────────────────
  private async resolveBusinessProfile(userId: string) {
    const profile = await this.prisma.businessProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!profile) {
      throw new AppError(
        'NO_BUSINESS_PROFILE',
        'Create a business profile before posting jobs.',
        403,
      );
    }
    return profile;
  }

  // ─── Helper: ownership check ──────────────────────────────────────────────────
  private async resolveOwnedJob(jobId: string, userId: string) {
    const profile = await this.resolveBusinessProfile(userId);
    const job = await this.prisma.job.findUnique({
      where: { id: jobId },
      include: JOB_INCLUDE,
    });
    if (!job) {
      throw new AppError('JOB_NOT_FOUND', 'Job not found.', 404);
    }
    if (job.businessProfileId !== profile.id) {
      throw new AppError('FORBIDDEN', 'You do not own this job posting.', 403);
    }
    return job;
  }

  // ─── Employer: create ─────────────────────────────────────────────────────────
  async create(userId: string, dto: CreateJobDto) {
    const profile = await this.resolveBusinessProfile(userId);
    return this.prisma.job.create({
      data: {
        businessProfileId: profile.id,
        title: dto.title.trim(),
        description: dto.description.trim(),
        category: dto.category.trim(),
        skills: dto.skills?.map((s) => s.trim()).filter(Boolean) ?? [],
        vacancies: dto.vacancies ?? 1,
        employmentType: dto.employmentType,
        workplaceType: (dto.workplaceType as 'on_site' | 'remote' | 'hybrid') ?? 'on_site',
        experienceRequired: dto.experienceRequired ?? null,
        salaryMin: dto.salaryMin ?? null,
        salaryMax: dto.salaryMax ?? null,
        state: dto.state?.trim() || 'Telangana',
        city: dto.city.trim(),
        area: dto.area?.trim() || null,
        education: dto.education?.trim() || null,
        deadline: dto.deadline ? new Date(dto.deadline) : null,
        contactInfo: dto.contactInfo?.trim() || null,
        status: 'draft',
      },
      include: JOB_INCLUDE,
    });
  }

  // ─── Employer: list their own jobs ────────────────────────────────────────────
  async findAllForEmployer(userId: string) {
    const profile = await this.resolveBusinessProfile(userId);
    return this.prisma.job.findMany({
      where: { businessProfileId: profile.id },
      include: JOB_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
  }

  // ─── Employer: get one of their own jobs ──────────────────────────────────────
  async findOneForEmployer(jobId: string, userId: string) {
    return this.resolveOwnedJob(jobId, userId);
  }

  // ─── Employer: update ─────────────────────────────────────────────────────────
  async update(jobId: string, userId: string, dto: UpdateJobDto) {
    const job = await this.resolveOwnedJob(jobId, userId);
    if (job.status === 'expired') {
      throw new AppError('JOB_EXPIRED', 'Expired jobs cannot be edited.', 422);
    }

    const data: Prisma.JobUpdateInput = {};
    if (dto.title !== undefined) data.title = dto.title.trim();
    if (dto.description !== undefined) data.description = dto.description.trim();
    if (dto.category !== undefined) data.category = dto.category.trim();
    if (dto.skills !== undefined) data.skills = dto.skills.map((s) => s.trim()).filter(Boolean);
    if (dto.vacancies !== undefined) data.vacancies = dto.vacancies;
    if (dto.employmentType !== undefined) data.employmentType = dto.employmentType;
    if (dto.workplaceType !== undefined)
      data.workplaceType = dto.workplaceType as 'on_site' | 'remote' | 'hybrid';
    if (dto.experienceRequired !== undefined) data.experienceRequired = dto.experienceRequired;
    if (dto.salaryMin !== undefined) data.salaryMin = dto.salaryMin;
    if (dto.salaryMax !== undefined) data.salaryMax = dto.salaryMax;
    if (dto.state !== undefined) data.state = dto.state.trim() || 'Telangana';
    if (dto.city !== undefined) data.city = dto.city.trim();
    if (dto.area !== undefined) data.area = dto.area.trim() || null;
    if (dto.education !== undefined) data.education = dto.education.trim() || null;
    if (dto.deadline !== undefined) data.deadline = dto.deadline ? new Date(dto.deadline) : null;
    if (dto.contactInfo !== undefined) data.contactInfo = dto.contactInfo.trim() || null;

    return this.prisma.job.update({
      where: { id: jobId },
      data,
      include: JOB_INCLUDE,
    });
  }

  // ─── Employer: delete ─────────────────────────────────────────────────────────
  async remove(jobId: string, userId: string) {
    await this.resolveOwnedJob(jobId, userId);
    await this.prisma.job.delete({ where: { id: jobId } });
    return { deleted: true };
  }

  // ─── Employer: publish ────────────────────────────────────────────────────────
  async publish(jobId: string, userId: string) {
    const job = await this.resolveOwnedJob(jobId, userId);
    if (job.status === 'published') {
      throw new AppError('ALREADY_PUBLISHED', 'This job is already published.', 422);
    }
    if (job.status === 'expired') {
      throw new AppError('JOB_EXPIRED', 'Expired jobs cannot be re-published.', 422);
    }
    return this.prisma.job.update({
      where: { id: jobId },
      data: {
        status: 'published',
        publishedAt: new Date(),
      },
      include: JOB_INCLUDE,
    });
  }

  // ─── Employer: close ─────────────────────────────────────────────────────────
  async close(jobId: string, userId: string) {
    const job = await this.resolveOwnedJob(jobId, userId);
    if (job.status === 'closed') {
      throw new AppError('ALREADY_CLOSED', 'This job is already closed.', 422);
    }
    return this.prisma.job.update({
      where: { id: jobId },
      data: { status: 'closed' },
      include: JOB_INCLUDE,
    });
  }

  // ─── Public: search & filter published jobs ───────────────────────────────────
  async findPublished(query: QueryJobsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.JobWhereInput = { status: 'published' };

    if (query.q) {
      const term = query.q.trim();
      where.OR = [
        { title: { contains: term, mode: 'insensitive' } },
        { description: { contains: term, mode: 'insensitive' } },
        { category: { contains: term, mode: 'insensitive' } },
      ];
    }
    if (query.category) where.category = { equals: query.category, mode: 'insensitive' };
    if (query.city) where.city = { contains: query.city.trim(), mode: 'insensitive' };
    if (query.state) where.state = { contains: query.state.trim(), mode: 'insensitive' };
    if (query.employmentType) where.employmentType = query.employmentType;
    if (query.experienceMax !== undefined) {
      where.experienceRequired = { lte: query.experienceMax };
    }
    if (query.salaryMin !== undefined) {
      where.salaryMax = { gte: query.salaryMin };
    }
    if (query.salaryMax !== undefined) {
      where.salaryMin = { lte: query.salaryMax };
    }

    let orderBy: Prisma.JobOrderByWithRelationInput = { publishedAt: 'desc' };
    if (query.sort === 'oldest') orderBy = { publishedAt: 'asc' };
    if (query.sort === 'salary_high') orderBy = { salaryMax: 'desc' };
    if (query.sort === 'salary_low') orderBy = { salaryMin: 'asc' };

    const [total, jobs] = await Promise.all([
      this.prisma.job.count({ where }),
      this.prisma.job.findMany({
        where,
        include: JOB_INCLUDE,
        orderBy,
        skip,
        take: limit,
      }),
    ]);

    return {
      jobs,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasMore: skip + jobs.length < total,
      },
    };
  }

  // ─── Public: single job detail ────────────────────────────────────────────────
  async findPublicById(jobId: string) {
    const job = await this.prisma.job.findUnique({
      where: { id: jobId },
      include: JOB_INCLUDE,
    });
    if (!job) throw new AppError('JOB_NOT_FOUND', 'Job not found.', 404);
    if (job.status !== 'published') {
      throw new AppError('JOB_NOT_AVAILABLE', 'This job listing is not publicly available.', 404);
    }
    return job;
  }

  // ─── Summary counts for employer dashboard ───────────────────────────────────
  async getEmployerStats(userId: string) {
    const profile = await this.resolveBusinessProfile(userId);
    const counts = await this.prisma.job.groupBy({
      by: ['status'],
      where: { businessProfileId: profile.id },
      _count: { id: true },
    });
    const result: Record<string, number> = {
      total: 0,
      draft: 0,
      published: 0,
      closed: 0,
      expired: 0,
    };
    for (const row of counts) {
      result[row.status] = row._count.id;
      result.total += row._count.id;
    }
    return result;
  }
}
