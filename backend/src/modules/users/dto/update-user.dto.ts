import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsIn, IsOptional, IsString, MinLength } from 'class-validator';
import { UpdateUserInput } from './user-inputs';

const LANGUAGES = ['en', 'te', 'hi'] as const;

export class UpdateUserDto {
  @ApiPropertyOptional({ example: 'Anil Kumar' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  fullName?: string;

  @ApiPropertyOptional({ example: 'anil@example.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: 'te', enum: LANGUAGES })
  @IsOptional()
  @IsIn(LANGUAGES as unknown as string[])
  preferredLanguage?: string;

  @ApiPropertyOptional({ example: 'Hyderabad' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ example: 'Telangana' })
  @IsOptional()
  @IsString()
  state?: string;

  toInput(): UpdateUserInput {
    return {
      fullName: this.fullName?.trim(),
      email: this.email?.trim(),
      preferredLanguage: this.preferredLanguage,
      city: this.city?.trim(),
      state: this.state,
    };
  }
}
