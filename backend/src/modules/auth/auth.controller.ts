import { Body, Controller, Get, HttpCode, Post, Req, Res } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { SessionService } from './session/session.service';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { Public } from './public.decorator';
import { env } from '../../env';

@ApiTags('auth')
@Controller('api/auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly sessions: SessionService,
  ) {}

  @Public()
  @Post('send-otp')
  @HttpCode(200)
  @ApiOperation({ summary: 'Send a verification OTP to a mobile number' })
  async sendOtp(@Body() body: SendOtpDto) {
    const result = await this.auth.sendOtp(body.phoneNumber);
    return { success: true, data: result };
  }

  @Public()
  @Post('verify-otp')
  @HttpCode(200)
  @ApiOperation({ summary: 'Verify an OTP and create a session (cookie)' })
  async verifyOtp(
    @Body() body: VerifyOtpDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.auth.verifyOtp(body.phoneNumber, body.code);
    response.cookie(this.sessions.cookieName, result.token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.nodeEnv === 'production',
      maxAge: env.sessionTtlDays * 24 * 60 * 60 * 1000,
      path: '/',
    });
    return { success: true, data: { user: result.user } };
  }

  @Public()
  @Post('logout')
  @HttpCode(200)
  @ApiOperation({ summary: 'Revoke the current session and clear the cookie' })
  async logout(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const token = request.cookies?.[this.sessions.cookieName] as string | undefined;
    await this.auth.logout(token);
    response.clearCookie(this.sessions.cookieName, { path: '/' });
    return { success: true, data: { message: 'Logged out successfully.' } };
  }

  @Get('me')
  @ApiOperation({ summary: 'Return the authenticated user with their profile capabilities' })
  async me(@Req() request: Request) {
    const userId = (request as Request & { userId?: string }).userId as string;
    const user = await this.auth.getSessionUser(userId);
    return { success: true, data: user };
  }
}
