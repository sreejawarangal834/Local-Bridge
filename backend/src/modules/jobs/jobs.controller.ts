import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { JobsService } from './jobs.service';
import { CreateJobDto } from './dto/create-job.dto';
import { UpdateJobDto } from './dto/update-job.dto';
import { QueryJobsDto } from './dto/query-jobs.dto';
import { Public } from '../auth/public.decorator';

function userIdOf(req: Request): string {
  return (req as Request & { userId?: string }).userId as string;
}

// ─── Employer endpoints (all require session) ────────────────────────────────

@ApiTags('employer-jobs')
@ApiBearerAuth()
@Controller('api/employer/jobs')
export class EmployerJobsController {
  constructor(private readonly jobs: JobsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new job posting (saved as draft)' })
  async create(@Req() req: Request, @Body() body: CreateJobDto) {
    const job = await this.jobs.create(userIdOf(req), body);
    return { success: true, data: job };
  }

  @Get()
  @ApiOperation({ summary: "List all of the employer's job postings" })
  async findAll(@Req() req: Request) {
    const jobs = await this.jobs.findAllForEmployer(userIdOf(req));
    return { success: true, data: jobs };
  }

  @Get('stats')
  @ApiOperation({ summary: 'Job posting counts by status for the employer dashboard' })
  async stats(@Req() req: Request) {
    const data = await this.jobs.getEmployerStats(userIdOf(req));
    return { success: true, data };
  }

  @Get(':id')
  @ApiOperation({ summary: "Get a single employer's job posting" })
  async findOne(@Req() req: Request, @Param('id') id: string) {
    const job = await this.jobs.findOneForEmployer(id, userIdOf(req));
    return { success: true, data: job };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a job posting' })
  async update(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() body: UpdateJobDto,
  ) {
    const job = await this.jobs.update(id, userIdOf(req), body);
    return { success: true, data: job };
  }

  @Delete(':id')
  @HttpCode(200)
  @ApiOperation({ summary: 'Delete a job posting permanently' })
  async remove(@Req() req: Request, @Param('id') id: string) {
    const result = await this.jobs.remove(id, userIdOf(req));
    return { success: true, data: result };
  }

  @Post(':id/publish')
  @HttpCode(200)
  @ApiOperation({ summary: 'Publish a draft or closed job posting' })
  async publish(@Req() req: Request, @Param('id') id: string) {
    const job = await this.jobs.publish(id, userIdOf(req));
    return { success: true, data: job };
  }

  @Post(':id/close')
  @HttpCode(200)
  @ApiOperation({ summary: 'Close a published job posting' })
  async close(@Req() req: Request, @Param('id') id: string) {
    const job = await this.jobs.close(id, userIdOf(req));
    return { success: true, data: job };
  }
}

// ─── Public endpoints (no auth required) ─────────────────────────────────────

@ApiTags('jobs')
@Controller('api/jobs')
export class PublicJobsController {
  constructor(private readonly jobs: JobsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Search and filter published jobs (paginated)' })
  async findPublished(@Query() query: QueryJobsDto) {
    const result = await this.jobs.findPublished(query);
    return { success: true, data: result };
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get public details for a single published job' })
  async findOne(@Param('id') id: string) {
    const job = await this.jobs.findPublicById(id);
    return { success: true, data: job };
  }
}
