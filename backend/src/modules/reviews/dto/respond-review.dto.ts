import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class RespondReviewDto {
  @ApiProperty({ example: 'Thank you for the feedback. It was a pleasure working with you.' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  response!: string;
}
