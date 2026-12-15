import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { CreateJobDto } from './create-job.dto';

// All fields from CreateJobDto become optional for PATCH operations.
export class UpdateJobDto extends PartialType(CreateJobDto) {}
