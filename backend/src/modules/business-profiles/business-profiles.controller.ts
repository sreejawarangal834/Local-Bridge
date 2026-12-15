import { Body, Controller, Get, Patch, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { BusinessProfilesService } from './business-profiles.service';
import { UpsertBusinessProfileDto } from './dto/upsert-business-profile.dto';

@ApiTags('businesses')
@ApiBearerAuth()
@Controller('api/businesses/profile')
export class BusinessProfilesController {
  constructor(private readonly businesses: BusinessProfilesService) {}

  @Post()
  @ApiOperation({ summary: 'Create the current user business profile (idempotent upsert)' })
  async create(@Req() request: Request, @Body() body: UpsertBusinessProfileDto) {
    const userId = (request as Request & { userId?: string }).userId as string;
    const profile = await this.businesses.upsertForUser(userId, body.toInput());
    return { success: true, data: profile };
  }

  @Get('me')
  @ApiOperation({ summary: 'Fetch the current user business profile' })
  async mine(@Req() request: Request) {
    const userId = (request as Request & { userId?: string }).userId as string;
    const profile = await this.businesses.findByUserId(userId);
    return { success: true, data: profile };
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update the current user business profile' })
  async update(@Req() request: Request, @Body() body: UpsertBusinessProfileDto) {
    const userId = (request as Request & { userId?: string }).userId as string;
    const profile = await this.businesses.upsertForUser(userId, body.toInput());
    return { success: true, data: profile };
  }
}
