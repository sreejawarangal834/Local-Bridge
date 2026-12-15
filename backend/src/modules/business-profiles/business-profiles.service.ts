import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { BusinessProfileInput } from './dto/business-profile-input';

@Injectable()
export class BusinessProfilesService {
  constructor(private readonly prisma: PrismaService) {}

  async upsertForUser(userId: string, input: BusinessProfileInput) {
    return this.prisma.businessProfile.upsert({
      where: { userId },
      create: {
        userId,
        businessName: input.businessName ?? null,
        businessCategory: input.businessCategory ?? null,
        city: input.city ?? null,
        state: input.state ?? 'Telangana',
        address: input.address ?? null,
        employerDesignation: input.employerDesignation ?? null,
      },
      update: {
        businessName: input.businessName ?? null,
        businessCategory: input.businessCategory ?? null,
        city: input.city ?? null,
        state: input.state ?? 'Telangana',
        address: input.address ?? null,
        employerDesignation: input.employerDesignation ?? null,
      },
    });
  }

  findByUserId(userId: string) {
    return this.prisma.businessProfile.findUnique({ where: { userId } });
  }
}
