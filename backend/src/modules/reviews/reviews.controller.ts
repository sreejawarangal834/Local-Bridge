import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { ReportReviewDto, UpdateReportStatusDto } from './dto/report-review.dto';
import { RespondReviewDto } from './dto/respond-review.dto';

function uid(req: Request): string {
  return (req as Request & { userId?: string }).userId as string;
}

// ─── Worker reviews ───────────────────────────────────────────────────────────

@ApiTags('reviews')
@ApiBearerAuth()
@Controller('api/worker/reviews')
export class WorkerReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  @Post()
  @ApiOperation({ summary: 'Worker: Submit a review for an employer after a completed assignment' })
  async create(@Req() req: Request, @Body() body: CreateReviewDto) {
    return { success: true, data: await this.reviews.createReview(uid(req), body) };
  }

  @Get('received')
  @ApiOperation({ summary: 'Worker: Reviews received from employers' })
  async received(@Req() req: Request, @Query('page') page?: string, @Query('limit') limit?: string) {
    return { success: true, data: await this.reviews.getReceivedReviews(uid(req), page ? +page : 1, limit ? +limit : 20) };
  }

  @Get('given')
  @ApiOperation({ summary: 'Worker: Reviews I submitted' })
  async given(@Req() req: Request, @Query('page') page?: string, @Query('limit') limit?: string) {
    return { success: true, data: await this.reviews.getGivenReviews(uid(req), page ? +page : 1, limit ? +limit : 20) };
  }

  @Get('eligible')
  @ApiOperation({ summary: 'Worker: Completed assignments not yet reviewed' })
  async eligible(@Req() req: Request) {
    return { success: true, data: await this.reviews.getEligibleAssignments(uid(req)) };
  }

  @Get('stats')
  @ApiOperation({ summary: 'Worker: My reputation stats' })
  async stats(@Req() req: Request) {
    return { success: true, data: await this.reviews.getReputationStats(uid(req)) };
  }
}

// ─── Employer reviews ─────────────────────────────────────────────────────────

@ApiTags('reviews')
@ApiBearerAuth()
@Controller('api/employer/reviews')
export class EmployerReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  @Post()
  @ApiOperation({ summary: 'Employer: Submit a review for a worker after a completed assignment' })
  async create(@Req() req: Request, @Body() body: CreateReviewDto) {
    return { success: true, data: await this.reviews.createReview(uid(req), body) };
  }

  @Get('received')
  @ApiOperation({ summary: 'Employer: Reviews received from workers' })
  async received(@Req() req: Request, @Query('page') page?: string, @Query('limit') limit?: string) {
    return { success: true, data: await this.reviews.getReceivedReviews(uid(req), page ? +page : 1, limit ? +limit : 20) };
  }

  @Get('given')
  @ApiOperation({ summary: 'Employer: Reviews I submitted' })
  async given(@Req() req: Request, @Query('page') page?: string, @Query('limit') limit?: string) {
    return { success: true, data: await this.reviews.getGivenReviews(uid(req), page ? +page : 1, limit ? +limit : 20) };
  }

  @Get('eligible')
  @ApiOperation({ summary: 'Employer: Completed assignments not yet reviewed' })
  async eligible(@Req() req: Request) {
    return { success: true, data: await this.reviews.getEligibleAssignments(uid(req)) };
  }

  @Get('stats')
  @ApiOperation({ summary: 'Employer: My reputation stats' })
  async stats(@Req() req: Request) {
    return { success: true, data: await this.reviews.getReputationStats(uid(req)) };
  }
}

// ─── Common review endpoints ─────────────────────────────────────────────────

@ApiTags('reviews')
@ApiBearerAuth()
@Controller('api/reviews')
export class ReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  @Get(':id')
  @ApiOperation({ summary: 'Get a single review' })
  async getOne(@Param('id') id: string) {
    return { success: true, data: await this.reviews.getReviewById(id) };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Edit your review (within 48 hours)' })
  async update(@Req() req: Request, @Param('id') id: string, @Body() body: { rating?: number; reviewText?: string }) {
    return { success: true, data: await this.reviews.updateReview(id, uid(req), body) };
  }

  @Delete(':id')
  @HttpCode(200)
  @ApiOperation({ summary: 'Delete your review (within 48 hours)' })
  async delete(@Req() req: Request, @Param('id') id: string) {
    return { success: true, data: await this.reviews.deleteReview(id, uid(req)) };
  }

  @Post(':id/report')
  @ApiOperation({ summary: 'Report a review as inappropriate' })
  async report(@Req() req: Request, @Param('id') id: string, @Body() body: ReportReviewDto) {
    return { success: true, data: await this.reviews.reportReview(id, uid(req), body) };
  }

  @Post(':id/response')
  @ApiOperation({ summary: 'Respond to a review (by the reviewee)' })
  async respond(@Req() req: Request, @Param('id') id: string, @Body() body: RespondReviewDto) {
    return { success: true, data: await this.reviews.respondToReview(id, uid(req), body) };
  }

  @Get('user/:userId/stats')
  @ApiOperation({ summary: 'Get reputation stats for any user (public)' })
  async userStats(@Param('userId') userId: string) {
    return { success: true, data: await this.reviews.getReputationStats(userId) };
  }

  @Get('user/:userId/received')
  @ApiOperation({ summary: 'Get reviews received by a user (public)' })
  async userReceived(@Param('userId') userId: string, @Query('page') page?: string) {
    return { success: true, data: await this.reviews.getReceivedReviews(userId, page ? +page : 1) };
  }
}

// ─── Admin moderation endpoints ───────────────────────────────────────────────

@ApiTags('admin-reviews')
@ApiBearerAuth()
@Controller('api/admin/reviews')
export class AdminReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  @Get('reports')
  @ApiOperation({ summary: 'Admin: List reported reviews' })
  async reports(@Query('status') status?: string) {
    return { success: true, data: await this.reviews.getReportedReviews(status) };
  }

  @Patch('reports/:reportId/status')
  @ApiOperation({ summary: 'Admin: Update report status (investigate, resolve, dismiss)' })
  async updateReport(@Param('reportId') reportId: string, @Body() body: UpdateReportStatusDto) {
    return { success: true, data: await this.reviews.updateReportStatus(reportId, body) };
  }

  @Delete(':id')
  @HttpCode(200)
  @ApiOperation({ summary: 'Admin: Remove a review that violates platform policies' })
  async deleteReview(@Param('id') id: string) {
    return { success: true, data: await this.reviews.adminDeleteReview(id) };
  }
}
