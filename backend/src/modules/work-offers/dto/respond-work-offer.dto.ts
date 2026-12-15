import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export const WORKER_RESPONSES = ['accepted', 'declined'] as const;

export class RespondWorkOfferDto {
  @ApiProperty({ enum: WORKER_RESPONSES, example: 'accepted' })
  @IsIn(WORKER_RESPONSES)
  response!: 'accepted' | 'declined';

  @ApiPropertyOptional({ example: 'Happy to accept. See you on 1st Feb.' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}
