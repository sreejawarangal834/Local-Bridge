import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AppError } from '../../common/app-error';

const PROFICIENCY_LEVELS = ['beginner', 'intermediate', 'advanced', 'expert'];

@Injectable()
export class WorkerSubresourcesService {
  constructor(private readonly prisma: PrismaService) {}

  async resolveOwnedProfileId(userId: string): Promise<string> {
    const profile = await this.prisma.workerProfile.findUnique({ where: { userId } });
    if (!profile) {
      throw new AppError('PROFILE_NOT_FOUND', 'Create your worker profile first.', 404);
    }
    return profile.id;
  }

  private async assertOwnership(userId: string, kind: 'skill' | 'experience' | 'education' | 'certification' | 'portfolio', recordId: string) {
    const profileId = await this.resolveOwnedProfileId(userId);
    let recordProfileId: string | null = null;
    if (kind === 'skill') {
      const row = await this.prisma.workerSkill.findUnique({ where: { id: recordId }, select: { workerProfileId: true } });
      recordProfileId = row?.workerProfileId ?? null;
    } else if (kind === 'experience') {
      const row = await this.prisma.workExperience.findUnique({ where: { id: recordId }, select: { workerProfileId: true } });
      recordProfileId = row?.workerProfileId ?? null;
    } else if (kind === 'education') {
      const row = await this.prisma.education.findUnique({ where: { id: recordId }, select: { workerProfileId: true } });
      recordProfileId = row?.workerProfileId ?? null;
    } else if (kind === 'certification') {
      const row = await this.prisma.certification.findUnique({ where: { id: recordId }, select: { workerProfileId: true } });
      recordProfileId = row?.workerProfileId ?? null;
    } else {
      const row = await this.prisma.portfolioItem.findUnique({ where: { id: recordId }, select: { workerProfileId: true } });
      recordProfileId = row?.workerProfileId ?? null;
    }
    if (!recordProfileId || recordProfileId !== profileId) {
      throw new AppError('RESOURCE_NOT_FOUND', 'Resource not found for this account.', 404);
    }
    return recordProfileId;
  }

  // ---- Skills ----
  async addSkill(userId: string, input: { skillName: string; proficiencyLevel?: string }) {
    const profileId = await this.resolveOwnedProfileId(userId);
    const level = input.proficiencyLevel ?? 'intermediate';
    if (!PROFICIENCY_LEVELS.includes(level)) {
      throw new AppError('INVALID_VALUE', 'Invalid proficiency level.', 422);
    }
    const name = input.skillName.trim().slice(0, 60);
    if (!name) throw new AppError('INVALID_VALUE', 'Skill name cannot be empty.', 422);
    const existing = await this.prisma.workerSkill.findUnique({
      where: { workerProfileId_skillName: { workerProfileId: profileId, skillName: name } },
    });
    if (existing) {
      return this.prisma.workerSkill.update({
        where: { id: existing.id },
        data: { proficiencyLevel: level },
      });
    }
    return this.prisma.workerSkill.create({
      data: { workerProfileId: profileId, skillName: name, proficiencyLevel: level },
    });
  }

  async updateSkill(userId: string, skillId: string, input: { skillName?: string; proficiencyLevel?: string }) {
    await this.assertOwnership(userId, 'skill', skillId);
    if (input.proficiencyLevel !== undefined && !PROFICIENCY_LEVELS.includes(input.proficiencyLevel)) {
      throw new AppError('INVALID_VALUE', 'Invalid proficiency level.', 422);
    }
    return this.prisma.workerSkill.update({
      where: { id: skillId },
      data: {
        ...(input.skillName !== undefined ? { skillName: input.skillName.trim().slice(0, 60) } : {}),
        ...(input.proficiencyLevel !== undefined ? { proficiencyLevel: input.proficiencyLevel } : {}),
      },
    });
  }

  async deleteSkill(userId: string, skillId: string) {
    await this.assertOwnership(userId, 'skill', skillId);
    await this.prisma.workerSkill.delete({ where: { id: skillId } });
    return { deleted: true };
  }

  // ---- Experience ----
  async addExperience(
    userId: string,
    input: {
      jobTitle: string;
      companyName?: string;
      location?: string;
      startDate: string;
      endDate?: string;
      currentlyWorking?: boolean;
      description?: string;
    },
  ) {
    const profileId = await this.resolveOwnedProfileId(userId);
    const start = new Date(input.startDate);
    if (Number.isNaN(start.getTime())) throw new AppError('INVALID_DATE', 'Invalid start date.', 422);
    const end = input.endDate && input.endDate !== '' ? new Date(input.endDate) : null;
    if (end && Number.isNaN(end.getTime())) throw new AppError('INVALID_DATE', 'Invalid end date.', 422);
    if (end && end < start) throw new AppError('INVALID_DATE_RANGE', 'End date cannot be before start date.', 422);
    return this.prisma.workExperience.create({
      data: {
        workerProfileId: profileId,
        jobTitle: input.jobTitle.trim().slice(0, 100),
        companyName: input.companyName?.trim().slice(0, 120) || null,
        location: input.location?.trim().slice(0, 120) || null,
        startDate: start,
        endDate: end,
        currentlyWorking: Boolean(input.currentlyWorking),
        description: input.description?.trim().slice(0, 2000) || null,
      },
    });
  }

  async updateExperience(userId: string, experienceId: string, input: Record<string, unknown>) {
    await this.assertOwnership(userId, 'experience', experienceId);
    const data: Record<string, unknown> = {};
    if (typeof input.jobTitle === 'string') data.jobTitle = input.jobTitle.trim().slice(0, 100);
    if (typeof input.companyName === 'string') data.companyName = input.companyName.trim().slice(0, 120) || null;
    if (typeof input.location === 'string') data.location = input.location.trim().slice(0, 120) || null;
    if (typeof input.startDate === 'string') data.startDate = new Date(input.startDate);
    if (typeof input.endDate === 'string') data.endDate = input.endDate ? new Date(input.endDate) : null;
    if (typeof input.currentlyWorking === 'boolean') data.currentlyWorking = input.currentlyWorking;
    if (typeof input.description === 'string') data.description = input.description.trim().slice(0, 2000) || null;
    return this.prisma.workExperience.update({ where: { id: experienceId }, data });
  }

  async deleteExperience(userId: string, experienceId: string) {
    await this.assertOwnership(userId, 'experience', experienceId);
    await this.prisma.workExperience.delete({ where: { id: experienceId } });
    return { deleted: true };
  }

  // ---- Education ----
  async addEducation(
    userId: string,
    input: { qualification: string; institutionName?: string; completionYear?: number },
  ) {
    const profileId = await this.resolveOwnedProfileId(userId);
    const year = input.completionYear ?? undefined;
    if (year !== undefined && (year < 1950 || year > new Date().getFullYear() + 1)) {
      throw new AppError('INVALID_VALUE', 'Invalid completion year.', 422);
    }
    return this.prisma.education.create({
      data: {
        workerProfileId: profileId,
        qualification: input.qualification.trim().slice(0, 120),
        institutionName: input.institutionName?.trim().slice(0, 120) || null,
        completionYear: year ?? null,
      },
    });
  }

  async updateEducation(userId: string, educationId: string, input: Record<string, unknown>) {
    await this.assertOwnership(userId, 'education', educationId);
    const data: Record<string, unknown> = {};
    if (typeof input.qualification === 'string') data.qualification = input.qualification.trim().slice(0, 120);
    if (typeof input.institutionName === 'string') data.institutionName = input.institutionName.trim().slice(0, 120) || null;
    if (input.completionYear !== undefined) data.completionYear = Number(input.completionYear);
    return this.prisma.education.update({ where: { id: educationId }, data });
  }

  async deleteEducation(userId: string, educationId: string) {
    await this.assertOwnership(userId, 'education', educationId);
    await this.prisma.education.delete({ where: { id: educationId } });
    return { deleted: true };
  }

  // ---- Certifications ----
  async addCertification(
    userId: string,
    input: { certificationName: string; issuingOrganization?: string; issueDate?: string; credentialUrl?: string },
  ) {
    const profileId = await this.resolveOwnedProfileId(userId);
    return this.prisma.certification.create({
      data: {
        workerProfileId: profileId,
        certificationName: input.certificationName.trim().slice(0, 140),
        issuingOrganization: input.issuingOrganization?.trim().slice(0, 140) || null,
        issueDate: input.issueDate ? new Date(input.issueDate) : null,
        credentialUrl: this.sanitizeUrl(input.credentialUrl) || null,
      },
    });
  }

  async deleteCertification(userId: string, certificationId: string) {
    await this.assertOwnership(userId, 'certification', certificationId);
    await this.prisma.certification.delete({ where: { id: certificationId } });
    return { deleted: true };
  }

  // ---- Portfolio ----
  async addPortfolioItem(
    userId: string,
    input: { title: string; description?: string; imageUrl?: string; category?: string; completedAt?: string },
  ) {
    const profileId = await this.resolveOwnedProfileId(userId);
    return this.prisma.portfolioItem.create({
      data: {
        workerProfileId: profileId,
        title: input.title.trim().slice(0, 140),
        description: input.description?.trim().slice(0, 2000) || null,
        imageUrl: this.sanitizeUrl(input.imageUrl) || null,
        category: input.category?.trim().slice(0, 80) || null,
        completedAt: input.completedAt ? new Date(input.completedAt) : null,
      },
    });
  }

  async deletePortfolioItem(userId: string, itemId: string) {
    await this.assertOwnership(userId, 'portfolio', itemId);
    await this.prisma.portfolioItem.delete({ where: { id: itemId } });
    return { deleted: true };
  }

  private sanitizeUrl(raw?: string): string | null {
    if (!raw) return null;
    const value = raw.trim();
    if (value.startsWith('/') && !value.includes('..')) return value.slice(0, 500);
    try {
      const url = new URL(value);
      return url.protocol === 'http:' || url.protocol === 'https:' ? url.toString().slice(0, 500) : null;
    } catch {
      return null;
    }
  }
}
