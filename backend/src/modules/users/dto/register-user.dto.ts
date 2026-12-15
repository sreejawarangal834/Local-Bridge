import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { RegisterUserInput, UpdateUserInput } from './user-inputs';
import { normalizePhoneNumber } from '../../../common/phone';

export const LANGUAGES = ['en', 'te', 'hi'] as const;
export const EMPLOYMENT_TYPES = ['full-time', 'part-time', 'contract', 'daily-wage'] as const;

export class InitialWorkerProfileDto {
  @ApiPropertyOptional({ example: 'electrician' })
  @IsOptional()
  @IsString()
  profession?: string;

  @ApiPropertyOptional({ example: ['wiring', 'fan repair'], type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  skills?: string[];

  @ApiPropertyOptional({ example: 5 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(60)
  experienceYears?: number;

  @ApiPropertyOptional({ example: 'full-time', enum: EMPLOYMENT_TYPES })
  @IsOptional()
  @IsIn(EMPLOYMENT_TYPES as unknown as string[])
  preferredEmploymentType?: string;

  @ApiPropertyOptional({ example: 'Hyderabad' })
  @IsOptional()
  @IsString()
  preferredLocation?: string;
}

export class InitialBusinessProfileDto {
  @ApiPropertyOptional({ example: 'Sri Sai Electricals' })
  @IsOptional()
  @IsString()
  businessName?: string;

  @ApiPropertyOptional({ example: 'Electrical Services' })
  @IsOptional()
  @IsString()
  businessCategory?: string;

  @ApiPropertyOptional({ example: 'Hyderabad' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ example: 'Telangana' })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiPropertyOptional({ example: '12-34, MG Road' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: 'Owner' })
  @IsOptional()
  @IsString()
  employerDesignation?: string;
}

export class RegisterUserDto {
  @ApiProperty({ example: 'Anil Kumar' })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  fullName!: string;

  @ApiProperty({ example: '9876543210' })
  @IsString()
  @IsNotEmpty()
  phoneNumber!: string;

  @ApiPropertyOptional({ example: 'anil@example.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: 'te', enum: LANGUAGES })
  @IsOptional()
  @IsIn(LANGUAGES as unknown as string[])
  preferredLanguage?: string;

  @ApiProperty({ example: 'Hyderabad' })
  @IsString()
  @IsNotEmpty()
  city!: string;

  @ApiPropertyOptional({ example: 'Telangana', default: 'Telangana' })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiPropertyOptional({ type: InitialWorkerProfileDto })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => InitialWorkerProfileDto)
  initialWorkerProfile?: InitialWorkerProfileDto;

  @ApiPropertyOptional({ type: InitialBusinessProfileDto })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => InitialBusinessProfileDto)
  initialBusinessProfile?: InitialBusinessProfileDto;

  toInput(): RegisterUserInput {
    return {
      fullName: this.fullName.trim(),
      phoneNumber: normalizePhoneNumber(this.phoneNumber),
      email: this.email?.trim() || undefined,
      preferredLanguage: this.preferredLanguage,
      city: this.city.trim(),
      state: this.state,
      initialWorkerProfile: this.initialWorkerProfile,
      initialBusinessProfile: this.initialBusinessProfile,
    };
  }
}

export type { UpdateUserInput };
