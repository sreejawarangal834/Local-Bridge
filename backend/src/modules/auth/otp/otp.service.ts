import { Inject, Injectable } from '@nestjs/common';
import { createHash, randomInt } from 'crypto';
import { PrismaService } from '../../../prisma/prisma.service';
import { env } from '../../../env';
import { AppError } from '../../../common/app-error';
import { SmsProvider } from './sms-provider.interface';

@Injectable()
export class OtpService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject('OTP_PROVIDER') private readonly sms: SmsProvider,
  ) {}

  private hash(code: string, phone: string): string {
    return createHash('sha256')
      .update(`${phone}:${code}:${process.env.DATABASE_URL ?? ''}`)
      .digest('hex');
  }

  private generateCode(): string {
    const max = 10 ** env.otp.length;
    return randomInt(0, max)
      .toString()
      .padStart(env.otp.length, '0');
  }

  async sendOtp(rawPhone: string, userId: string | null) {
    const now = new Date();

    // Rate limit OTP sends per phone number.
    const recentCount = await this.prisma.otpCode.count({
      where: {
        phoneNumber: rawPhone,
        createdAt: { gte: new Date(now.getTime() - env.otp.rateLimitWindowMinutes * 60_000) },
      },
    });
    if (recentCount >= env.otp.rateLimitMax) {
      throw new AppError(
        'OTP_RATE_LIMITED',
        'Too many OTP requests. Please try again later.',
        429,
      );
    }

    // Enforce resend cooldown based on the most recent code.
    const latest = await this.prisma.otpCode.findFirst({
      where: { phoneNumber: rawPhone },
      orderBy: { createdAt: 'desc' },
    });
    if (latest) {
      const cooldownElapsedMs = now.getTime() - latest.createdAt.getTime();
      if (cooldownElapsedMs < env.otp.resendCooldownSeconds * 1000 && !latest.consumedAt) {
        throw new AppError(
          'OTP_COOLDOWN',
          `Please wait ${Math.ceil(
            (env.otp.resendCooldownSeconds * 1000 - cooldownElapsedMs) / 1000,
          )}s before requesting a new code.`,
          429,
        );
      }
      await this.prisma.otpCode.deleteMany({
        where: { phoneNumber: rawPhone, consumedAt: null },
      });
    }

    const code = this.generateCode();
    await this.prisma.otpCode.create({
      data: {
        phoneNumber: rawPhone,
        codeHash: this.hash(code, rawPhone),
        expiresAt: new Date(now.getTime() + env.otp.ttlMinutes * 60_000),
      },
    });

    await this.sms.send(rawPhone, `Local Bridge: your verification code is ${code}`);

    const response: { expiresInMinutes: number; devCode?: string } = {
      expiresInMinutes: env.otp.ttlMinutes,
    };
    if (env.otp.mockDebug && env.nodeEnv !== 'production') {
      response.devCode = code;
    }
    return response;
  }

  async verifyOtp(rawPhone: string, rawCode: string): Promise<boolean> {
    const record = await this.prisma.otpCode.findFirst({
      where: { phoneNumber: rawPhone },
      orderBy: { createdAt: 'desc' },
    });

    if (!record || record.consumedAt) return false;
    if (record.expiresAt.getTime() < Date.now()) {
      await this.prisma.otpCode.delete({ where: { id: record.id } }).catch(() => undefined);
      return false;
    }
    if (record.attempts >= env.otp.maxAttempts) {
      await this.prisma.otpCode.delete({ where: { id: record.id } }).catch(() => undefined);
      return false;
    }

    const matches = this.hash(rawCode, rawPhone) === record.codeHash;
    if (matches) {
      await this.prisma.otpCode.update({
        where: { id: record.id },
        data: { consumedAt: new Date() },
      });
      return true;
    }

    await this.prisma.otpCode.update({
      where: { id: record.id },
      data: { attempts: record.attempts + 1 },
    });
    return false;
  }
}
