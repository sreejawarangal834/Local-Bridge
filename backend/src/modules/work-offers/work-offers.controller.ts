import { Body, Controller, Get, HttpCode, Param, Patch, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { WorkOffersService } from './work-offers.service';
import { CreateWorkOfferDto } from './dto/create-work-offer.dto';
import { RespondWorkOfferDto } from './dto/respond-work-offer.dto';

function uid(req: Request): string {
  return (req as Request & { userId?: string }).userId as string;
}

// ── Employer endpoints ───────────────────────────────────────────────────────

@ApiTags('work-offers')
@ApiBearerAuth()
@Controller('api/employer/work-offers')
export class EmployerWorkOffersController {
  constructor(private readonly offers: WorkOffersService) {}

  @Post()
  @ApiOperation({ summary: 'Employer: Send a work offer to an applicant' })
  async create(@Req() req: Request, @Body() body: CreateWorkOfferDto) {
    const data = await this.offers.create(uid(req), body);
    return { success: true, data };
  }

  @Get()
  @ApiOperation({ summary: 'Employer: List all work offers' })
  async list(@Req() req: Request) {
    const data = await this.offers.listForEmployer(uid(req));
    return { success: true, data };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Employer: Get a work offer' })
  async getOne(@Req() req: Request, @Param('id') id: string) {
    const data = await this.offers.getOneForEmployer(id, uid(req));
    return { success: true, data };
  }

  @Patch(':id/cancel')
  @HttpCode(200)
  @ApiOperation({ summary: 'Employer: Cancel a pending work offer' })
  async cancel(@Req() req: Request, @Param('id') id: string) {
    const data = await this.offers.cancel(id, uid(req));
    return { success: true, data };
  }
}

// ── Worker endpoints ─────────────────────────────────────────────────────────

@ApiTags('work-offers')
@ApiBearerAuth()
@Controller('api/worker/work-offers')
export class WorkerWorkOffersController {
  constructor(private readonly offers: WorkOffersService) {}

  @Get()
  @ApiOperation({ summary: 'Worker: List work offers received' })
  async list(@Req() req: Request) {
    const data = await this.offers.listForWorker(uid(req));
    return { success: true, data };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Worker: Get a work offer detail' })
  async getOne(@Req() req: Request, @Param('id') id: string) {
    const data = await this.offers.getOneForWorker(id, uid(req));
    return { success: true, data };
  }

  @Patch(':id/respond')
  @HttpCode(200)
  @ApiOperation({ summary: 'Worker: Accept or decline a work offer' })
  async respond(@Req() req: Request, @Param('id') id: string, @Body() body: RespondWorkOfferDto) {
    const data = await this.offers.respond(id, uid(req), body);
    return { success: true, data };
  }
}
