import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export const ALL_STATUSES = ['pending', 'under_review', 'shortlisted', 'rejected', 'accepted', 'withdrawn'];

export class QueryApplicationsDto {
  @ApiPropertyOptional({ description: 'Filter by status', enum: ALL_STATUSES })
  @IsOptional()
  @IsIn(ALL_STATUSES)
  status?: string;

  @ApiPropertyOptional({ description: 'Search applicant name or skills' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}
