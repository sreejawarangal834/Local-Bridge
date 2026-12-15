import 'dotenv/config';

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === '') {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function intEnv(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
}

export const env = {
  databaseUrl: required('DATABASE_URL'),
  port: intEnv('PORT', 4000),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  frontendOrigin: process.env.FRONTEND_ORIGIN ?? 'http://localhost:3000',
  sessionTtlDays: intEnv('SESSION_TTL_DAYS', 30),
  otp: {
    length: intEnv('OTP_LENGTH', 6),
    ttlMinutes: intEnv('OTP_TTL_MINUTES', 5),
    resendCooldownSeconds: intEnv('OTP_RESEND_COOLDOWN_SECONDS', 60),
    maxAttempts: intEnv('OTP_MAX_ATTEMPTS', 5),
    rateLimitWindowMinutes: intEnv('OTP_RATE_LIMIT_WINDOW_MINUTES', 15),
    rateLimitMax: intEnv('OTP_RATE_LIMIT_MAX', 5),
    provider: process.env.OTP_PROVIDER ?? 'mock',
    mockDebug: (process.env.MOCK_OTP_DEBUG ?? 'false') === 'true',
  },
  uploads: {
    provider: process.env.UPLOAD_PROVIDER ?? 'local',
    cloudinaryUrl: process.env.CLOUDINARY_URL,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  },
};
