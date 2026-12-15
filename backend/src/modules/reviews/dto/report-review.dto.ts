import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export const REPORT_REASONS = ['abusive', 'spam', 'fake', 'irrelevant', 'harassment', 'other'] as const;
export const ADMIN_STATUSES = ['UNDER_REVIEW', 'RESOLVED', 'DISMISSED'] as const;

export class ReportReviewDto {
  @ApiProperty({ enum: REPORT_REASONS, example: 'fake' })
  @IsIn(REPORT_REASONS)
  reason!: string;

  @ApiPropertyOptional({ example: 'This review is not from a real work engagement.' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
}

export class UpdateReportStatusDto {
  @ApiProperty({ enum: ADMIN_STATUSES, example: 'RESOLVED' })
  @IsIn(ADMIN_STATUSES)
  status!: string;

  @ApiPropertyOptional({ example: 'Review removed after investigation.' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  adminNote?: string;
}
