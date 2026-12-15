# Local Bridge

Connecting Skills. Creating Opportunities.

Local Bridge is a professional employment and networking platform for India's unorganised and underserved workforce. It connects skilled workers (electricians, plumbers, carpenters, mechanics, painters, sales executives, delivery workers, medical representatives, and more) with employers (shop owners, contractors, small businesses, and service companies). The initial release focuses on Telangana, with architecture ready to expand across India.

 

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

- **Frontend:** Next.js (App Router), React, TypeScript, CSS.
- **Backend:** NestJS, TypeScript, Prisma ORM, PostgreSQL, Swagger/OpenAPI docs.
 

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
 
 
 
