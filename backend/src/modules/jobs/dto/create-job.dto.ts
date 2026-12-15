import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsDateString,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export const EMPLOYMENT_TYPES = [
  'full-time',
  'part-time',
  'contract',
  'temporary',
  'freelance',
  'daily-wage',
];

export const WORKPLACE_TYPES = ['on_site', 'remote', 'hybrid'];

export class CreateJobDto {
  @ApiProperty({ example: 'Senior Electrician' })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(120)
  title!: string;

  @ApiProperty({ example: 'We are looking for an experienced electrician for residential installations...' })
  @IsString()
  @IsNotEmpty()
  @MinLength(20)
  @MaxLength(5000)
  description!: string;

  @ApiProperty({ example: 'electrician' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  category!: string;

  @ApiPropertyOptional({ example: ['wiring', 'troubleshooting'], type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MaxLength(60, { each: true })
  skills?: string[];

  @ApiPropertyOptional({ example: 2 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(999)
  vacancies?: number;

  @ApiProperty({ example: 'full-time', enum: EMPLOYMENT_TYPES })
  @IsString()
  @IsIn(EMPLOYMENT_TYPES)
  employmentType!: string;

  @ApiPropertyOptional({ example: 'on_site', enum: WORKPLACE_TYPES })
  @IsOptional()
  @IsIn(WORKPLACE_TYPES)
  workplaceType?: string;

  @ApiPropertyOptional({ example: 2 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(40)
  experienceRequired?: number;

  @ApiPropertyOptional({ example: 18000 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  salaryMin?: number;

  @ApiPropertyOptional({ example: 28000 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  salaryMax?: number;

  @ApiPropertyOptional({ example: 'Telangana' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  state?: string;

  @ApiProperty({ example: 'Hyderabad' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  city!: string;

  @ApiPropertyOptional({ example: 'Ameerpet' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  area?: string;

  @ApiPropertyOptional({ example: 'ITI / Diploma preferred' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  education?: string;

  @ApiPropertyOptional({ example: '2027-03-31' })
  @IsOptional()
  @IsDateString()
  deadline?: string;

  @ApiPropertyOptional({ example: '9876543210' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  contactInfo?: string;
}
