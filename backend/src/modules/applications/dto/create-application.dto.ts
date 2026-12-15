import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateApplicationDto {
  @ApiProperty({ example: 'cmxlflebu0005ba5j5m1j11d8', description: 'ID of the job to apply for' })
  @IsString()
  @IsNotEmpty()
  jobId!: string;

  @ApiPropertyOptional({ example: 'I am very interested in this role because...' })
  @IsOptional()
  @IsString()
  @MaxLength(3000)
  coverLetter?: string;

  @ApiPropertyOptional({ example: 'I am available to start immediately.' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  additionalInfo?: string;

  // resumeUrl is set after uploading via POST /api/applications/resume-upload
  @ApiPropertyOptional({ example: '/uploads/resumes/abc123.pdf' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  resumeUrl?: string;
}
