import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
import { phoneNumberSchema } from '../../../common/phone';

export class SendOtpDto {
  @ApiProperty({ example: '9876543210', description: 'Indian mobile number' })
  @IsString()
  @IsNotEmpty()
  phoneNumber!: string;
}

export const sendOtpSchema = phoneNumberSchema;
