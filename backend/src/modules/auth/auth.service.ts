import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { SessionService } from './session/session.service';
import { OtpService } from './otp/otp.service';
import { AppError } from '../../common/app-error';
import { SessionUserDto } from './dto/session-user.dto';
import { phoneNumberSchema } from '../../common/phone';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly otp: OtpService,
    private readonly sessions: SessionService,
  ) {}

  private parsePhone(rawPhone: string): string {
    const parsed = phoneNumberSchema.safeParse(rawPhone);
    if (!parsed.success) {
      throw new AppError('INVALID_PHONE', parsed.error.issues[0]?.message ?? 'Invalid phone number.', 422);
    }
    return parsed.data;
  }

  async sendOtp(rawPhone: string) {
    const phone = this.parsePhone(rawPhone);
    const user = await this.prisma.user.findUnique({ where: { phoneNumber: phone } });
    return this.otp.sendOtp(phone, user?.id ?? null);
  }

  async verifyOtp(rawPhone: string, rawCode: string) {
    const phone = this.parsePhone(rawPhone);
    const verified = await this.otp.verifyOtp(phone, rawCode);
    if (!verified) {
      throw new AppError('INVALID_OTP', 'The code you entered is incorrect or has expired.', 401);
    }

    const user = await this.prisma.user.upsert({
      where: { phoneNumber: phone },
      create: { phoneNumber: phone, phoneVerified: true },
      update: { phoneVerified: true },
      include: { workerProfile: true, businessProfile: true },
    });

    const token = await this.sessions.create(user.id);
    return { user: this.toSessionUser(user), token };
  }

  async logout(token: string | undefined) {
    if (token) await this.sessions.revoke(token);
  }

  async getSessionUser(userId: string): Promise<SessionUserDto> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { workerProfile: true, businessProfile: true },
    });
    if (!user) {
      throw new AppError('USER_NOT_FOUND', 'User account no longer exists.', 401);
    }
    return this.toSessionUser(user);
  }

  private toSessionUser(user: {
    id: string;
    fullName: string | null;
    phoneNumber: string;
    email: string | null;
    preferredLanguage: string;
    city: string | null;
    state: string;
    phoneVerified: boolean;
    workerProfile: unknown | null;
    businessProfile: unknown | null;
  }): SessionUserDto {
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
      profileComplete: Boolean(
        user.fullName &&
          user.city &&
          (hasWorkerProfile || hasBusinessProfile),
      ),
    };
  }
}
