import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { BusinessProfileInput } from './business-profile-input';

export class UpsertBusinessProfileDto {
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

  @ApiPropertyOptional({ example: '12-34, MG Road, Hyderabad' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: 'Owner' })
  @IsOptional()
  @IsString()
  employerDesignation?: string;

  toInput(): BusinessProfileInput {
    return {
      businessName: this.businessName?.trim() || undefined,
      businessCategory: this.businessCategory?.trim() || undefined,
      city: this.city?.trim() || undefined,
      state: this.state?.trim() || undefined,
      address: this.address?.trim() || undefined,
      employerDesignation: this.employerDesignation?.trim() || undefined,
    };
  }
}
