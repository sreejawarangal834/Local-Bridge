import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export const WAGE_TYPES = ['DAILY', 'HOURLY', 'WEEKLY', 'MONTHLY', 'FIXED'] as const;

export class CreateWorkOfferDto {
  @ApiProperty({ example: 'cmxlflebu0005ba5j5m1j11d8', description: 'Application ID' })
  @IsString()
  @IsNotEmpty()
  applicationId!: string;

  @ApiProperty({ example: 'Residential Electrical Work — 3 days' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title!: string;

  @ApiProperty({ example: 'Complete wiring of 2BHK flat including MCB panel installation.' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  description!: string;

  @ApiProperty({ example: 800, description: 'Proposed wage in INR' })
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  proposedWage!: number;

  @ApiProperty({ enum: WAGE_TYPES, example: 'DAILY' })
  @IsIn(WAGE_TYPES)
  wageType!: string;

  @ApiProperty({ example: 'Ameerpet, Hyderabad' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  workLocation!: string;

  @ApiProperty({ example: '2027-02-01T08:00:00.000Z', description: 'Work start date/time (ISO 8601)' })
  @IsDateString()
  workDate!: string;

  @ApiPropertyOptional({ example: '2027-02-03T18:00:00.000Z', description: 'Work end date (optional for multi-day)' })
  @IsOptional()
  @IsDateString()
  workEndDate?: string;

  @ApiPropertyOptional({ example: 8, description: 'Expected daily work hours' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0.5)
  @Max(24)
  workHours?: number;

  @ApiPropertyOptional({ example: 'Bring your own tools. Report by 8 AM.' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  additionalInstructions?: string;

  @ApiPropertyOptional({ example: '2027-01-28T23:59:59.000Z', description: 'Offer expiry (optional)' })
  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}
