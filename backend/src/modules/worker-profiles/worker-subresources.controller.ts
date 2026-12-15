import { Body, Controller, Delete, Get, Param, Patch, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { WorkerSubresourcesService } from './worker-subresources.service';

@ApiTags('workers')
@ApiBearerAuth()
@Controller('api/workers/profile/me')
export class WorkerSubresourcesController {
  constructor(private readonly subresources: WorkerSubresourcesService) {}

  // Skills
  @Post('skills')
  @ApiOperation({ summary: 'Add a skill to the current worker profile' })
  async addSkill(@Req() request: Request, @Body() body: { skillName: string; proficiencyLevel?: string }) {
    const data = await this.subresources.addSkill(userIdOf(request), body);
    return { success: true, data };
  }

  @Patch('skills/:skillId')
  @ApiOperation({ summary: 'Update a skill entry' })
  async updateSkill(
    @Req() request: Request,
    @Param('skillId') skillId: string,
    @Body() body: { skillName?: string; proficiencyLevel?: string },
  ) {
    const data = await this.subresources.updateSkill(userIdOf(request), skillId, body);
    return { success: true, data };
  }

  @Delete('skills/:skillId')
  @ApiOperation({ summary: 'Remove a skill entry' })
  async deleteSkill(@Req() request: Request, @Param('skillId') skillId: string) {
    const data = await this.subresources.deleteSkill(userIdOf(request), skillId);
    return { success: true, data };
  }

  // Experience
  @Post('experience')
  @ApiOperation({ summary: 'Add a work experience record' })
  async addExperience(@Req() request: Request, @Body() body: Record<string, unknown>) {
    const data = await this.subresources.addExperience(userIdOf(request), body as never);
    return { success: true, data };
  }

  @Patch('experience/:experienceId')
  @ApiOperation({ summary: 'Update a work experience record' })
  async updateExperience(
    @Req() request: Request,
    @Param('experienceId') experienceId: string,
    @Body() body: Record<string, unknown>,
  ) {
    const data = await this.subresources.updateExperience(userIdOf(request), experienceId, body);
    return { success: true, data };
  }

  @Delete('experience/:experienceId')
  @ApiOperation({ summary: 'Delete a work experience record' })
  async deleteExperience(@Req() request: Request, @Param('experienceId') experienceId: string) {
    const data = await this.subresources.deleteExperience(userIdOf(request), experienceId);
    return { success: true, data };
  }

  // Education
  @Post('education')
  @ApiOperation({ summary: 'Add an education record' })
  async addEducation(@Req() request: Request, @Body() body: Record<string, unknown>) {
    const data = await this.subresources.addEducation(userIdOf(request), body as never);
    return { success: true, data };
  }

  @Patch('education/:educationId')
  @ApiOperation({ summary: 'Update an education record' })
  async updateEducation(
    @Req() request: Request,
    @Param('educationId') educationId: string,
    @Body() body: Record<string, unknown>,
  ) {
    const data = await this.subresources.updateEducation(userIdOf(request), educationId, body);
    return { success: true, data };
  }

  @Delete('education/:educationId')
  @ApiOperation({ summary: 'Delete an education record' })
  async deleteEducation(@Req() request: Request, @Param('educationId') educationId: string) {
    const data = await this.subresources.deleteEducation(userIdOf(request), educationId);
    return { success: true, data };
  }

  // Certifications
  @Post('certifications')
  @ApiOperation({ summary: 'Add a certification' })
  async addCertification(@Req() request: Request, @Body() body: Record<string, unknown>) {
    const data = await this.subresources.addCertification(userIdOf(request), body as never);
    return { success: true, data };
  }

  @Delete('certifications/:certificationId')
  @ApiOperation({ summary: 'Delete a certification' })
  async deleteCertification(@Req() request: Request, @Param('certificationId') certificationId: string) {
    const data = await this.subresources.deleteCertification(userIdOf(request), certificationId);
    return { success: true, data };
  }

  // Portfolio
  @Post('portfolio')
  @ApiOperation({ summary: 'Add a portfolio item' })
  async addPortfolioItem(@Req() request: Request, @Body() body: Record<string, unknown>) {
    const data = await this.subresources.addPortfolioItem(userIdOf(request), body as never);
    return { success: true, data };
  }

  @Delete('portfolio/:itemId')
  @ApiOperation({ summary: 'Delete a portfolio item' })
  async deletePortfolioItem(@Req() request: Request, @Param('itemId') itemId: string) {
    const data = await this.subresources.deletePortfolioItem(userIdOf(request), itemId);
    return { success: true, data };
  }
}

function userIdOf(request: Request): string {
  return (request as Request & { userId?: string }).userId as string;
}
