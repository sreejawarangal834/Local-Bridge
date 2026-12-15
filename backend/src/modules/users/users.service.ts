import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AppError } from '../../common/app-error';
import { RegisterUserInput, UpdateUserInput } from './dto/user-inputs';
import { SessionUserDto } from '../auth/dto/session-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async register(input: RegisterUserInput, userId?: string): Promise<SessionUserDto> {
    // If the caller already has a verified session (e.g. completing onboarding
    // after OTP verify), attach personal details to that account instead of
    // creating a duplicate user.
    if (userId) {
      const existing = await this.prisma.user.findUnique({ where: { id: userId } });
      if (existing) {
        await this.update(userId, input);
        return this.createInitialProfiles(userId, input);
      }
    }

    const clash = await this.prisma.user.findUnique({
      where: { phoneNumber: input.phoneNumber },
    });
    if (clash) {
      throw new AppError('PHONE_ALREADY_REGISTERED', 'This mobile number is already registered. Please log in.', 409);
    }

    const user = await this.prisma.user.create({
      data: {
        fullName: input.fullName,
        phoneNumber: input.phoneNumber,
        email: input.email ?? null,
        preferredLanguage: input.preferredLanguage ?? 'en',
        city: input.city ?? null,
        state: input.state ?? 'Telangana',
        phoneVerified: false,
      },
      include: { workerProfile: true, businessProfile: true },
    });

    // Optional initial profiles created during onboarding step 4.
    await this.createInitialProfiles(user.id, input);

    return this.loadSessionUser(user.id);
  }

  private async createInitialProfiles(userId: string, input: RegisterUserInput) {
    if (input.initialWorkerProfile) {
      await this.prisma.workerProfile.upsert({
        where: { userId },
        create: { userId, ...input.initialWorkerProfile },
        update: input.initialWorkerProfile,
      });
    }
    if (input.initialBusinessProfile) {
      await this.prisma.businessProfile.upsert({
        where: { userId },
        create: {
          userId,
          state: input.initialBusinessProfile.state ?? 'Telangana',
          ...Object.fromEntries(
            Object.entries(input.initialBusinessProfile).filter(([key]) => key !== 'state'),
          ),
        },
        update: {
          ...Object.fromEntries(
            Object.entries(input.initialBusinessProfile).filter(([key]) => key !== 'state'),
          ),
        },
      });
    }
    return this.loadSessionUser(userId);
  }

  async update(userId: string, input: UpdateUserInput): Promise<SessionUserDto> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new AppError('USER_NOT_FOUND', 'User not found.', 404);

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(input.fullName !== undefined ? { fullName: input.fullName } : {}),
        ...(input.email !== undefined ? { email: input.email } : {}),
        ...(input.preferredLanguage !== undefined ? { preferredLanguage: input.preferredLanguage } : {}),
        ...(input.city !== undefined ? { city: input.city } : {}),
        ...(input.state !== undefined ? { state: input.state } : {}),
      },
    });
    return this.loadSessionUser(userId);
  }

  async loadSessionUser(userId: string): Promise<SessionUserDto> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { workerProfile: true, businessProfile: true },
    });
    if (!user) throw new AppError('USER_NOT_FOUND', 'User not found.', 404);

    const hasWorkerProfile = Boolean(user.workerProfile);
    const hasBusinessProfile = Boolean(user.businessProfile);
    return {
      id: user.id,
      fullName: user.fullName,
      phoneNumber: user.phoneNumber,
      email: user.email,
      preferredLanguage: user.preferredLanguage,
      city: user.city,
      state: user.state,
      phoneVerified: user.phoneVerified,
      hasWorkerProfile,
      hasBusinessProfile,
      profileComplete: Boolean(user.fullName && user.city && (hasWorkerProfile || hasBusinessProfile)),
    };
  }
}
