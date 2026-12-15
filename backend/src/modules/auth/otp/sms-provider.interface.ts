export interface SmsProvider {
  /** Deliver an OTP message to the given phone number. */
  send(phoneNumber: string, message: string): Promise<void>;
}
