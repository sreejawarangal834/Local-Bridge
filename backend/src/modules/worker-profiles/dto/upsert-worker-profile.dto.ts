import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { WorkerProfileInput } from './worker-profile-input';

export const EMPLOYMENT_STATUSES = ['employed', 'unemployed', 'fresher', 'self-employed'];
export const EMPLOYMENT_TYPES = [
  'full-time',
  'part-time',
  'contract',
  'temporary',
  'freelance',
  'daily-wage',
];
export const SALARY_PERIODS = ['monthly', 'daily', 'hourly'];
export const AVAILABILITY_STATES = ['immediately', 'from-date', 'not-looking'];
export const VISIBILITY = ['public', 'private'];
export const PROFICIENCY_LEVELS = ['beginner', 'intermediate', 'advanced', 'expert'];

export class UpsertWorkerProfileDto {
  @ApiPropertyOptional({ example: 'Experienced Electrician | Residential & Commercial' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  headline?: string;

  @ApiPropertyOptional({ example: 'Residential wiring specialist with 8 years on site.' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  professionalSummary?: string;

  @ApiPropertyOptional({ example: 'electrician' })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  profession?: string;

  @ApiPropertyOptional({ example: ['ac-technician'], type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  secondaryProfessions?: string[];

  @ApiPropertyOptional({ example: 8 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(60)
  experienceYears?: number;

  @ApiPropertyOptional({ enum: EMPLOYMENT_STATUSES })
  @IsOptional()
  @IsIn(EMPLOYMENT_STATUSES)
  employmentStatus?: string;

  @ApiPropertyOptional({ enum: EMPLOYMENT_TYPES })
  @IsOptional()
  @IsIn(EMPLOYMENT_TYPES)
  preferredEmploymentType?: string;

  @ApiPropertyOptional({ example: 18000 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  expectedSalaryMin?: number;

  @ApiPropertyOptional({ example: 28000 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  expectedSalaryMax?: number;

  @ApiPropertyOptional({ enum: SALARY_PERIODS })
  @IsOptional()
  @IsIn(SALARY_PERIODS)
  salaryPeriod?: string;

  @ApiPropertyOptional({ enum: AVAILABILITY_STATES })
  @IsOptional()
  @IsIn(AVAILABILITY_STATES)
  availability?: string;

  @ApiPropertyOptional({ example: '2027-01-15' })
  @IsOptional()
  @IsDateString()
  availableFrom?: string;

  @ApiPropertyOptional({ example: '10th standard' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  highestEducation?: string;

  @ApiPropertyOptional({ example: 'Zilla Parishad High School' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  institutionName?: string;

  @ApiPropertyOptional({ example: 'Ameerpet' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  area?: string;

  @ApiPropertyOptional({ example: 'Hyderabad' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  preferredLocation?: string;

  @ApiPropertyOptional({ example: ['Hyderabad', 'Secunderabad'], type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  preferredLocations?: string[];

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  willingToRelocate?: boolean;

  @ApiPropertyOptional({ enum: VISIBILITY, default: 'public' })
  @IsOptional()
  @IsIn(VISIBILITY)
  profileVisibility?: string;

  @ApiPropertyOptional({ example: '/uploads/dev/abc123.jpg' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  profileImageUrl?: string;

  toInput(): WorkerProfileInput {
    return {
      headline: this.headline,
      professionalSummary: this.professionalSummary,
      profession: this.profession,
      secondaryProfessions: this.secondaryProfessions,
      experienceYears: this.experienceYears,
      employmentStatus: this.employmentStatus,
      preferredEmploymentType: this.preferredEmploymentType,
      expectedSalaryMin: this.expectedSalaryMin,
      expectedSalaryMax: this.expectedSalaryMax,
      salaryPeriod: this.salaryPeriod,
      availability: this.availability,
      availableFrom: this.availableFrom,
      highestEducation: this.highestEducation,
      institutionName: this.institutionName,
      area: this.area,
      preferredLocation: this.preferredLocation,
      preferredLocations: this.preferredLocations,
      willingToRelocate: this.willingToRelocate,
      profileVisibility: this.profileVisibility,
      profileImageUrl: this.profileImageUrl,
    };
  }
}
