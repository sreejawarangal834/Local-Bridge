import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class SendMessageDto {
  @ApiProperty({ example: 'Hi, I am interested in this opportunity.' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  content!: string;
}
