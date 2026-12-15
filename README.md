# Local Bridge

Connecting Skills. Creating Opportunities.

Local Bridge is a professional employment and networking platform for India's unorganised and underserved workforce. It connects skilled workers (electricians, plumbers, carpenters, mechanics, painters, sales executives, delivery workers, medical representatives, and more) with employers (shop owners, contractors, small businesses, and service companies). The initial release focuses on Telangana, with architecture ready to expand across India.

This repository contains **Module 1**: landing page, phone-based OTP authentication, multi-step onboarding, and dashboard shells for workers and employers.

## Repository layout

```
local-bridge/
├── backend/               NestJS modular monolith (REST API)
│   ├── prisma/schema.prisma
│   ├── prisma/seed.ts
│   └── src/
│       ├── common/         App errors, global filter, phone helpers
│       ├── prisma/         Prisma client service
│       └── modules/
│           ├── auth/       OTP + session auth (send-otp, verify-otp, logout, me)
│           ├── users/      Registration and personal details
│           ├── worker-profiles/
│           ├── business-profiles/
│           └── health/
├── frontend/              Next.js App Router + Tailwind + TanStack Query
│   └── src/
│       ├── app/            Landing, jobs, login, register, dashboard, legal pages
│       ├── components/     Shared UI (button, input, field, OTP input), layout, landing sections
│       └── lib/            API client, auth hooks, validation, types, sample data
└── README.md
```

## Tech stack

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn-style component library, Lucide icons, React Hook Form + Zod, TanStack Query.
- **Backend:** NestJS, TypeScript, Prisma ORM, PostgreSQL, Swagger/OpenAPI docs.
- **Auth:** phone-number OTP verification with hashed one-time codes, opaque session cookies, rate limits and cooldowns. Development uses a configurable mock SMS provider; swap in a real provider (MSG91, Twilio, etc.) by implementing the `SmsProvider` interface.

## Prerequisites

- Node.js 20+
- PostgreSQL 14+ running locally
- npm

## Local setup

1. **Create the database** (adjust user/password as needed):

   ```sql
   CREATE ROLE localbridge LOGIN PASSWORD 'localbridge';
   CREATE DATABASE localbridge OWNER localbridge;
   ```

2. **Backend**

   ```bash
   cd backend
   cp .env.example .env          # adjust DATABASE_URL if needed
   npm install
   npm run prisma:generate
   npm run prisma:migrate        # creates tables (first run prompts for a migration name)
   npm run prisma:seed           # optional: demo worker + employer users
   npm run start:dev              # http://localhost:4000
   ```

   The OpenAPI documentation is served at `http://localhost:4000/api/docs`.

3. **Frontend**

   ```bash
   cd ../frontend
   cp .env.example .env.local    # NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
   npm install
   npm run dev                    # http://localhost:3000
   ```

## Authentication flow

1. `POST /api/auth/send-otp` with `{ "phoneNumber": "9876543210" }`. In development (`MOCK_OTP_DEBUG=true`), the response includes `devCode` with the generated OTP, and the code is also logged by the mock SMS provider. Disable this in production.
2. `POST /api/auth/verify-otp` with `{ phoneNumber, code }`. On success the backend sets an httpOnly session cookie (`lb_session`) and returns the user summary including `hasWorkerProfile` / `hasBusinessProfile`.
3. `GET /api/auth/me` returns the current session user; all users/workers/businesses endpoints require this cookie.
4. `POST /api/auth/logout` revokes the session and clears the cookie.

## API overview

All responses use a consistent envelope: `{ "success": true, "data": ... }` or `{ "success": false, "error": { "code", "message" } }`.

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | public | Service + database health |
| POST | `/api/auth/send-otp` | public | Request OTP for a mobile number |
| POST | `/api/auth/verify-otp` | public | Verify OTP, create session cookie |
| POST | `/api/auth/logout` | session | Revoke session |
| GET | `/api/auth/me` | session | Current user summary |
| POST | `/api/users/register` | session | Save personal details + initial profiles |
| GET | `/api/users/me` | session | Current user record |
| PATCH | `/api/users/me` | session | Update personal details |
| POST | `/api/workers/profile` | session | Create/upsert worker profile |
| GET | `/api/workers/profile/me` | session | Fetch worker profile |
| PATCH | `/api/workers/profile/me` | session | Update worker profile |
| POST | `/api/businesses/profile` | session | Create/upsert business profile |
| GET | `/api/businesses/profile/me` | session | Fetch business profile |
| PATCH | `/api/businesses/profile/me` | session | Update business profile |

Note: `/api/users/register` requires a session created by OTP verification, which the frontend flow guarantees (register sends the verified phone together with profile data; the backend attaches details to the session user rather than duplicating accounts).

## Module 1 scope

- Landing page with hero search, categories, how-it-works, featured sample jobs (clearly labelled), employer CTA, about, and footer.
- Multi-step registration: account type (worker or employer, both capabilities available on one account later) → personal info → OTP verification → profile setup, with skip support for non-essential fields.
- Login with OTP and resend cooldown.
- Protected dashboard shell showing worker tools and employer tools based on the capabilities on the account, plus editable worker/business profile pages.
- Jobs discovery page with category and location filtering over clearly-labelled sample data (real job listings arrive in Module 2).
- Explore Businesses page placeholder with sample entries.

## Development notes

- No secrets in code: database URL, OTP settings, and CORS origin come from environment variables (`backend/.env`, `frontend/.env.local`). Both `.env.example` files document every variable.
- OTPs and session tokens are stored only as SHA-256 hashes, expire automatically, and are rate-limited (resend cooldown, per-window request caps, attempt limits).
- Sample job/business data lives in `frontend/src/lib/jobs.ts` and is always badged as sample content until real listings exist.
