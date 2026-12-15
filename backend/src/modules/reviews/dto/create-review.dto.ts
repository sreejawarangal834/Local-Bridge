import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateReviewDto {
  @ApiProperty({ example: 'cmxassignmentid', description: 'ID of the completed WorkAssignment' })
  @IsString()
  @IsNotEmpty()
  assignmentId!: string;

  @ApiProperty({ example: 4, minimum: 1, maximum: 5 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  rating!: number;

  @ApiPropertyOptional({ example: 'Very professional and punctual. Good quality work.' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  reviewText?: string;
}
