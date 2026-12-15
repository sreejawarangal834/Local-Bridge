import { z } from 'zod';

const phoneRegex = /^[6-9]\d{9}$/;

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

export const phoneField = z
  .string()
  .transform(normalizePhone)
  .refine((value) => phoneRegex.test(value), 'Enter a valid 10-digit Indian mobile number');

export const personalInfoSchema = z.object({
  fullName: z.string().min(2, 'Enter your full name'),
  phoneNumber: phoneField,
  email: z.string().email('Enter a valid email address').optional().or(z.literal('')),
  preferredLanguage: z.enum(['en', 'te', 'hi']),
  city: z.string().min(2, 'Enter your city'),
  state: z.string().min(2, 'Select your state'),
});

export type PersonalInfoValues = {
  fullName: string;
  phoneNumber: string;
  email: string;
  preferredLanguage: string;
  city: string;
  state: string;
};

export const workerProfileSchema = z.object({
  profession: z.string().min(2, 'Choose your profession'),
  skills: z.array(z.string().min(1)).max(12),
  experienceYears: z
    .number({ invalid_type_error: 'Enter your experience in years' })
    .int()
    .min(0, 'Experience cannot be negative')
    .max(60, 'Enter up to 60 years'),
  preferredEmploymentType: z.enum(['full-time', 'part-time', 'contract', 'daily-wage']),
  preferredLocation: z.string().min(2, 'Enter your preferred work location'),
});

export type WorkerProfileValues = {
  profession: string;
  skills: string[];
  experienceYears: number;
  preferredEmploymentType: string;
  preferredLocation: string;
};

export const businessProfileSchema = z.object({
  businessName: z.string().min(2, 'Enter your business name'),
  businessCategory: z.string().min(2, 'Choose your business category'),
  city: z.string().min(2, 'Enter the business city'),
  state: z.string().min(2, 'Select the business state'),
  address: z.string().optional().or(z.literal('')),
  employerDesignation: z.string().min(2, 'Enter your designation'),
});

export type BusinessProfileValues = {
  businessName: string;
  businessCategory: string;
  city: string;
  state: string;
  address: string;
  employerDesignation: string;
};
