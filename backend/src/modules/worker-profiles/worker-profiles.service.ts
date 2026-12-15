import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AppError } from '../../common/app-error';
import { WorkerProfileInput } from './dto/worker-profile-input';

const EMPLOYMENT_STATUSES = ['employed', 'unemployed', 'fresher', 'self-employed'];
const EMPLOYMENT_TYPES = ['full-time', 'part-time', 'contract', 'temporary', 'freelance', 'daily-wage'];
const SALARY_PERIODS = ['monthly', 'daily', 'hourly'];
const AVAILABILITY_STATES = ['immediately', 'from-date', 'not-looking'];
const VISIBILITY = ['public', 'private'];

export const PROFILE_INCLUDE = {
  workerSkills: true,
  workExperiences: { orderBy: { startDate: 'desc' as const } },
  educations: true,
  certifications: true,
  portfolioItems: { orderBy: { createdAt: 'desc' as const } },
} as const;

@Injectable()
export class WorkerProfilesService {
  constructor(private readonly prisma: PrismaService) {}

  async ensureProfile(userId: string) {
    return this.prisma.workerProfile.upsert({
      where: { userId },
      create: { userId },
      update: {},
    });
  }

  private validateEnum(value: string | undefined, allowed: string[], field: string) {
    if (value !== undefined && value !== '' && !allowed.includes(value)) {
      throw new AppError('INVALID_VALUE', `Invalid ${field}.`, 422);
    }
  }

  private toProfileData(input: WorkerProfileInput) {
    const data: Record<string, unknown> = {};
    const assign = (key: string, value: unknown) => {
      if (value !== undefined) data[key] = value === '' ? null : value;
    };
    assign('profileImageUrl', input.profileImageUrl);
    assign('headline', input.headline?.trim());
    assign('professionalSummary', input.professionalSummary?.trim());
    assign('profession', input.profession?.trim());
    assign('secondaryProfessions', input.secondaryProfessions?.map((p) => p.trim()).filter(Boolean));
    assign('experienceYears', input.experienceYears);
    assign('employmentStatus', input.employmentStatus);
    assign('preferredEmploymentType', input.preferredEmploymentType);
    assign('expectedSalaryMin', input.expectedSalaryMin);
    assign('expectedSalaryMax', input.expectedSalaryMax);
    assign('salaryPeriod', input.salaryPeriod);
    assign('availability', input.availability);
    assign('availableFrom', input.availableFrom ? new Date(input.availableFrom) : input.availableFrom === '' ? null : undefined);
    assign('highestEducation', input.highestEducation);
    assign('institutionName', input.institutionName?.trim());
    assign('area', input.area?.trim());
    assign('preferredLocation', input.preferredLocation?.trim());
    assign('preferredLocations', input.preferredLocations?.map((l) => l.trim()).filter(Boolean));
    assign('willingToRelocate', input.willingToRelocate);
    assign('profileVisibility', input.profileVisibility);

    this.validateEnum(input.employmentStatus, EMPLOYMENT_STATUSES, 'employment status');
    this.validateEnum(input.preferredEmploymentType, EMPLOYMENT_TYPES, 'employment type');
    this.validateEnum(input.salaryPeriod, SALARY_PERIODS, 'salary period');
    this.validateEnum(input.availability, AVAILABILITY_STATES, 'availability');
    this.validateEnum(input.profileVisibility, VISIBILITY, 'visibility');
    if (
      input.expectedSalaryMin !== undefined &&
      input.expectedSalaryMax !== undefined &&
      input.expectedSalaryMin !== null &&
      input.expectedSalaryMax !== null &&
      input.expectedSalaryMax < input.expectedSalaryMin
    ) {
      throw new AppError('INVALID_SALARY_RANGE', 'Maximum salary must be at least the minimum.', 422);
    }
    return data;
  }

  async upsertForUser(userId: string, input: WorkerProfileInput) {
    await this.ensureProfile(userId);
    await this.prisma.workerProfile.update({
      where: { userId },
      data: this.toProfileData(input),
    });
    return this.findFullByUserId(userId);
  }

  async findFullByUserId(userId: string) {
    return this.prisma.workerProfile.findUnique({
      where: { userId },
      include: PROFILE_INCLUDE,
    });
  }

  async findByUserId(userId: string) {
    return this.findFullByUserId(userId);
  }

  async createForUser(userId: string, input: WorkerProfileInput) {
    return this.upsertForUser(userId, input);
  }

  async getPublicProfile(profileId: string) {
    const profile = await this.prisma.workerProfile.findFirst({
      where: {
        OR: [{ id: profileId }, { user: { phoneNumber: profileId } }],
      },
      include: {
        ...PROFILE_INCLUDE,
        user: { select: { fullName: true, city: true, state: true, preferredLanguage: true } },
      },
    });
    if (!profile) throw new AppError('PROFILE_NOT_FOUND', 'Worker profile not found.', 404);
    if (profile.profileVisibility === 'private') {
      throw new AppError('PROFILE_PRIVATE', 'This worker profile is not publicly visible.', 403);
    }

    // Public projection: intentionally excludes phone/email and any private fields.
    return {
      id: profile.id,
      fullName: profile.user.fullName,
      city: profile.user.city,
      state: profile.user.state,
      profileImageUrl: profile.profileImageUrl,
      headline: profile.headline,
      professionalSummary: profile.professionalSummary,
      profession: profile.profession,
      secondaryProfessions: profile.secondaryProfessions,
      experienceYears: profile.experienceYears,
      availability: profile.availability,
      preferredEmploymentType: profile.preferredEmploymentType,
      area: profile.area,
      skills: profile.workerSkills.map((s) => ({ name: s.skillName, level: s.proficiencyLevel })),
      workExperience: profile.workExperiences.map((e) => ({
        jobTitle: e.jobTitle,
        companyName: e.companyName,
        location: e.location,
        startDate: e.startDate,
        endDate: e.endDate,
        currentlyWorking: e.currentlyWorking,
        description: e.description,
      })),
      education: profile.educations.map((e) => ({
        qualification: e.qualification,
        institutionName: e.institutionName,
        completionYear: e.completionYear,
      })),
      certifications: profile.certifications.map((c) => ({
        certificationName: c.certificationName,
        issuingOrganization: c.issuingOrganization,
        issueDate: c.issueDate,
      })),
      portfolio: profile.portfolioItems.map((p) => ({
        title: p.title,
        description: p.description,
        imageUrl: p.imageUrl,
        category: p.category,
        completedAt: p.completedAt,
      })),
    };
  }

  async getCompletion(userId: string) {
    const profile = await this.findFullByUserId(userId);
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { fullName: true, city: true },
    });
    if (!profile) {
      return { percentage: 0, completed: [], missing: sectionsOf(missingAll()) };
    }

    const checks: Record<string, boolean> = {
      personalInformation: Boolean(user?.fullName && user?.city),
      headline: Boolean(profile.headline && profile.headline.trim()),
      aboutSection: Boolean(profile.professionalSummary && profile.professionalSummary.trim()),
      profession: Boolean(profile.profession),
      skills: profile.workerSkills.length > 0,
      experience: profile.workExperiences.length > 0 || profile.employmentStatus === 'fresher',
      location: Boolean(profile.preferredLocation || profile.area || user?.city),
      jobPreferences: Boolean(profile.preferredEmploymentType && profile.availability),
      profilePhotograph: Boolean(profile.profileImageUrl),
      portfolio: profile.portfolioItems.length > 0,
    };

    const completed = Object.entries(checks).filter(([, ok]) => ok).map(([key]) => key);
    const missing = Object.entries(checks).filter(([, ok]) => !ok).map(([key]) => key);
    const percentage = Math.round((completed.length / Object.keys(checks).length) * 100);
    return {
      percentage,
      completed,
      missing,
      suggestions: missingSuggestions(missing),
    };
  }
}

function sectionsOf(list: string[]) {
  return list;
}

function missingAll() {
  return [
    'personalInformation',
    'headline',
    'aboutSection',
    'profession',
    'skills',
    'experience',
    'location',
    'jobPreferences',
    'profilePhotograph',
    'portfolio',
  ];
}

function missingSuggestions(missing: string[]): string[] {
  const map: Record<string, string> = {
    personalInformation: 'Add your name and city under personal information.',
    headline: 'Add a professional headline so employers instantly see your specialisation.',
    aboutSection: 'Write a short summary describing your work and strengths.',
    profession: 'Select your primary profession.',
    skills: 'Add at least one skill with your proficiency level.',
    experience: 'Add work experience, or mark yourself as a fresher.',
    location: 'Set your preferred work location.',
    jobPreferences: 'Choose your preferred employment type and availability.',
    profilePhotograph: 'Upload a profile photograph.',
    portfolio: 'Add photos of your completed work to your portfolio.',
  };
  return missing.map((key) => map[key] ?? key);
}
