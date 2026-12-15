import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

// Statuses an employer is allowed to set.
export const EMPLOYER_ALLOWED_STATUSES = ['under_review', 'shortlisted', 'rejected', 'accepted'];

export class UpdateApplicationStatusDto {
  @ApiProperty({ example: 'shortlisted', enum: EMPLOYER_ALLOWED_STATUSES })
  @IsString()
  @IsIn(EMPLOYER_ALLOWED_STATUSES)
  status!: string;

  @ApiPropertyOptional({ example: 'Impressive skills and experience.' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}
