import { Body, Controller, Get, Param, Patch, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { WorkerProfilesService } from './worker-profiles.service';
import { UpsertWorkerProfileDto } from './dto/upsert-worker-profile.dto';
import { Public } from '../auth/public.decorator';

@ApiTags('workers')
@ApiBearerAuth()
@Controller('api/workers')
export class WorkerProfilesController {
  constructor(private readonly workers: WorkerProfilesService) {}

  @Post('profile')
  @ApiOperation({ summary: 'Create or replace the current user worker profile' })
  async create(@Req() request: Request, @Body() body: UpsertWorkerProfileDto) {
    const userId = userIdOf(request);
    const profile = await this.workers.upsertForUser(userId, body.toInput());
    return { success: true, data: profile };
  }

  @Get('profile/me')
  @ApiOperation({ summary: 'Fetch the current user worker profile with all sections' })
  async mine(@Req() request: Request) {
    const userId = userIdOf(request);
    const profile = await this.workers.findByUserId(userId);
    return { success: true, data: profile };
  }

  @Patch('profile/me')
  @ApiOperation({ summary: 'Update the current user worker profile fields' })
  async update(@Req() request: Request, @Body() body: UpsertWorkerProfileDto) {
    const userId = userIdOf(request);
    const profile = await this.workers.upsertForUser(userId, body.toInput());
    return { success: true, data: profile };
  }

  @Get('profile/me/completion')
  async completion(@Req() request: Request) {
    const userId = userIdOf(request);
    const data = await this.workers.getCompletion(userId);
    return { success: true, data };
  }

  @Public()
  @Get('profile/:id')
  @ApiOperation({ summary: 'Public worker profile (sanitised; no private contact data)' })
  async publicProfile(@Param('id') id: string) {
    const data = await this.workers.getPublicProfile(id);
    return { success: true, data };
  }
}

function userIdOf(request: Request): string {
  return (request as Request & { userId?: string }).userId as string;
}
