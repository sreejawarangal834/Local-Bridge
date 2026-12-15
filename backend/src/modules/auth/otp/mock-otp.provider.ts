import { Injectable, Logger } from '@nestjs/common';
import { SmsProvider } from './sms-provider.interface';

/**
 * Mock SMS provider used in development. Logs the OTP to the server console
 * instead of sending an SMS. Replace with a real provider (e.g. MSG91,
 * Twilio) by implementing the SmsProvider interface and swapping the
 * 'OTP_PROVIDER' binding in auth.module.ts.
 */
@Injectable()
export class MockOtpProvider implements SmsProvider {
  private readonly logger = new Logger(MockOtpProvider.name);

  async send(phoneNumber: string, message: string): Promise<void> {
    this.logger.log(`[MOCK SMS] to ${phoneNumber}: ${message}`);
  }
}
