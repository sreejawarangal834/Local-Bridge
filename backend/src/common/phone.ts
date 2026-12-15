import { z } from 'zod';

/**
 * Normalise an Indian mobile number to a stable 10-digit local format
 * (strips +91 / 91 prefixes, spaces and punctuation).
 */
export function normalizePhoneNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

export const phoneNumberSchema = z
  .string()
  .transform(normalizePhoneNumber)
  .refine((value) => /^[6-9]\d{9}$/.test(value), {
    message: 'Enter a valid 10-digit Indian mobile number',
  });

export type PhoneNumber = z.infer<typeof phoneNumberSchema>;
