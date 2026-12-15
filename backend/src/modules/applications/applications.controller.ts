import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import { ApplicationsService } from './applications.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationStatusDto } from './dto/update-status.dto';
import { QueryApplicationsDto } from './dto/query-applications.dto';
import { Public } from '../auth/public.decorator';
import { env } from '../../env';

function uid(req: Request): string {
  return (req as Request & { userId?: string }).userId as string;
}

const UPLOAD_ROOT = path.resolve(process.cwd(), env.nodeEnv === 'production' ? 'uploads' : 'uploads-dev');
const RESUME_ALLOWED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
const RESUME_MAX_BYTES = 5 * 1024 * 1024; // 5 MB

// ─── Worker endpoints ─────────────────────────────────────────────────────────

@ApiTags('applications')
@ApiBearerAuth()
@Controller('api/applications')
export class ApplicationsController {
  constructor(private readonly applications: ApplicationsService) {}

  @Post()
  @ApiOperation({ summary: 'Worker: Submit a job application' })
  async submit(@Req() req: Request, @Body() body: CreateApplicationDto) {
    const application = await this.applications.submit(uid(req), body);
    return { success: true, data: application };
  }

  @Post('resume-upload')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Worker: Upload a resume (PDF or Word, max 5 MB)' })
  async uploadResume(@UploadedFile() file?: Express.Multer.File) {
    if (!file?.buffer) throw new BadRequestException('Attach a resume file in the "file" field.');
    if (!RESUME_ALLOWED_TYPES.includes(file.mimetype)) {
      throw new BadRequestException('Only PDF and Word documents (.doc, .docx) are accepted.');
    }
    if (file.size > RESUME_MAX_BYTES) throw new BadRequestException('Resume must be 5 MB or smaller.');

    const ext = file.mimetype === 'application/pdf' ? '.pdf'
      : file.mimetype === 'application/msword' ? '.doc' : '.docx';
    const name = `${crypto.randomUUID()}${ext}`;
    const dir = path.join(UPLOAD_ROOT, 'resumes');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, name), file.buffer);

    const url = `/uploads/${env.nodeEnv === 'production' ? '' : 'dev/'}resumes/${name}`;
    return {
      success: true,
      data: {
        url,
        storage: 'local-dev',
        note: 'Resume stored locally for development. Configure cloud storage for production.',
      },
    };
  }

  @Get('my')
  @ApiOperation({ summary: 'Worker: List my applications' })
  async myApplications(@Req() req: Request, @Query() query: QueryApplicationsDto) {
    const data = await this.applications.getMyApplications(uid(req), query);
    return { success: true, data };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Worker: Get application detail' })
  async getOne(@Req() req: Request, @Param('id') id: string) {
    const data = await this.applications.getMyApplicationById(id, uid(req));
    return { success: true, data };
  }

  @Patch(':id/withdraw')
  @HttpCode(200)
  @ApiOperation({ summary: 'Worker: Withdraw an application' })
  async withdraw(@Req() req: Request, @Param('id') id: string) {
    const data = await this.applications.withdraw(id, uid(req));
    return { success: true, data };
  }
}

// ─── Employer endpoints ───────────────────────────────────────────────────────

@ApiTags('employer-applications')
@ApiBearerAuth()
@Controller('api/employer')
export class EmployerApplicationsController {
  constructor(private readonly applications: ApplicationsService) {}

  @Get('applications')
  @ApiOperation({ summary: 'Employer: All applications across owned jobs' })
  async all(@Req() req: Request, @Query() query: QueryApplicationsDto) {
    const data = await this.applications.getEmployerApplications(uid(req), query);
    return { success: true, data };
  }

  @Get('applications/stats')
  @ApiOperation({ summary: 'Employer: Application counts by status' })
  async stats(@Req() req: Request) {
    const data = await this.applications.getEmployerApplicationStats(uid(req));
    return { success: true, data };
  }

  @Get('applications/:id')
  @ApiOperation({ summary: 'Employer: Get single application detail' })
  async getOne(@Req() req: Request, @Param('id') id: string) {
    const data = await this.applications.getEmployerApplicationById(id, uid(req));
    return { success: true, data };
  }

  @Patch('applications/:id/status')
  @HttpCode(200)
  @ApiOperation({ summary: 'Employer: Update application status' })
  async updateStatus(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() body: UpdateApplicationStatusDto,
  ) {
    const data = await this.applications.updateStatus(id, uid(req), body);
    return { success: true, data };
  }

  @Get('jobs/:jobId/applicants')
  @ApiOperation({ summary: 'Employer: Get applicants for a specific job' })
  async jobApplicants(
    @Req() req: Request,
    @Param('jobId') jobId: string,
    @Query() query: QueryApplicationsDto,
  ) {
    const data = await this.applications.getJobApplicants(jobId, uid(req), query);
    return { success: true, data };
  }
}
