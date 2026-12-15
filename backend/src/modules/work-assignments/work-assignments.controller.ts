import { Body, Controller, Get, HttpCode, Param, Patch, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { WorkAssignmentsService } from './work-assignments.service';
import { IsOptional, IsString, MaxLength } from 'class-validator';

class CompleteOrCancelDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}

function uid(req: Request): string {
  return (req as Request & { userId?: string }).userId as string;
}

// ── Worker ───────────────────────────────────────────────────────────────────

@ApiTags('assignments')
@ApiBearerAuth()
@Controller('api/worker/assignments')
export class WorkerAssignmentsController {
  constructor(private readonly assignments: WorkAssignmentsService) {}

  @Get()
  @ApiOperation({ summary: 'Worker: List my work assignments' })
  async list(@Req() req: Request) {
    return { success: true, data: await this.assignments.listForWorker(uid(req)) };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Worker: Get assignment details' })
  async getOne(@Req() req: Request, @Param('id') id: string) {
    return { success: true, data: await this.assignments.getOneForWorker(id, uid(req)) };
  }

  @Patch(':id/start')
  @HttpCode(200)
  @ApiOperation({ summary: 'Worker: Start work (confirmed → in_progress)' })
  async start(@Req() req: Request, @Param('id') id: string) {
    return { success: true, data: await this.assignments.workerStart(id, uid(req)) };
  }

  @Patch(':id/complete')
  @HttpCode(200)
  @ApiOperation({ summary: 'Worker: Mark work complete (in_progress → completed)' })
  async complete(@Req() req: Request, @Param('id') id: string) {
    return { success: true, data: await this.assignments.workerComplete(id, uid(req)) };
  }
}

// ── Employer ─────────────────────────────────────────────────────────────────

@ApiTags('assignments')
@ApiBearerAuth()
@Controller('api/employer/assignments')
export class EmployerAssignmentsController {
  constructor(private readonly assignments: WorkAssignmentsService) {}

  @Get()
  @ApiOperation({ summary: 'Employer: List assignments for my jobs' })
  async list(@Req() req: Request) {
    return { success: true, data: await this.assignments.listForEmployer(uid(req)) };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Employer: Get assignment details' })
  async getOne(@Req() req: Request, @Param('id') id: string) {
    return { success: true, data: await this.assignments.getOneForEmployer(id, uid(req)) };
  }

  @Patch(':id/complete')
  @HttpCode(200)
  @ApiOperation({ summary: 'Employer: Mark assignment complete' })
  async complete(@Req() req: Request, @Param('id') id: string, @Body() body: CompleteOrCancelDto) {
    return { success: true, data: await this.assignments.employerComplete(id, uid(req), body.notes) };
  }

  @Patch(':id/cancel')
  @HttpCode(200)
  @ApiOperation({ summary: 'Employer: Cancel an assignment' })
  async cancel(@Req() req: Request, @Param('id') id: string, @Body() body: CompleteOrCancelDto) {
    return { success: true, data: await this.assignments.employerCancel(id, uid(req), body.notes) };
  }
}
