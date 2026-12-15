import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { OtpService } from './otp/otp.service';
import { MockOtpProvider } from './otp/mock-otp.provider';
import { SessionService } from './session/session.service';
import { SessionAuthGuard } from './session/auth.guard';

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    SessionService,
    OtpService,
    { provide: 'OTP_PROVIDER', useClass: MockOtpProvider },
    { provide: APP_GUARD, useClass: SessionAuthGuard },
  ],
  exports: [SessionService],
})
export class AuthModule {}
