# Development Status (Phase 2)

## Implemented & Verified in Code + Automated Harness
- **Prisma Schema & SQL Migrations**: Updated `prisma/schema.prisma` with UUID/UTC `User`, multi-role `UserRole` (`STUDENT`, `INSTRUCTOR`, `PROBLEM_SETTER`, `CONTEST_ORGANIZER`, `MODERATOR`, `ADMIN`), `UserSession`, `UserSettings`, and `PasswordResetToken`, plus initial SQL migration (`prisma/migrations/20261204000000_phase2_auth_users/migration.sql`) and repeatable `prisma/seed.ts`.
- **Authentication & Session Endpoints (`/api/v1/auth/*`)**: Registration, login by email or handle, logout with DB session revocation, `/me` session hydration, change-password (revoking other sessions), enumeration-safe forgot-password, and reset-password token consumption.
- **Security Controls**: Argon2id hashing, opaque SHA-256 session token storage, `HttpOnly` iframe-compatible cookies, CSRF Origin/`X-Requested-With` verification, and auth endpoint rate limiting.
- **RBAC & Admin API (`/api/v1/admin/*`)**: Backend `requireAuth` (`401`) and `requireRoles('ADMIN')` (`403`) middleware; user search, role filter, status filter, pagination, detail inspection, account activation/deactivation, and role updates with last-admin protection.
- **Frontend Auth, Settings & Admin UI**: Centralized `AuthContext`, `ProtectedRoute`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/dashboard`, `/profile`, `/profile/:username`, `/settings`, `/admin`, and Monaco/i18n preference syncing.
- **Automated Tests**: `src/utils/logic.test.ts` and `server/tests/auth.test.ts` executed on `node:test`.

## External Infrastructure Required (Not Provisioned in Preview Container)
- **Live PostgreSQL Server**: PostgreSQL is not installed or running in this container (`DATABASE_URL` unset). Live SQL migration execution (`prisma migrate deploy`), seeding (`npm run db:seed`), and end-to-end live PostgreSQL queries must be run once an external PostgreSQL database is connected. The server handles unconfigured/unreachable PostgreSQL gracefully via `/api/v1/health` (`database: false`) and HTTP `503`.
- **Email Provider (SMTP)**: `POST /api/v1/auth/forgot-password` records hashed reset tokens in the database without user enumeration, and explicitly reports that email delivery is not configured until an SMTP provider is integrated.

## Scheduled for Phase 3+
- **Online Judge & Submissions**: Redis + BullMQ job queues and isolated Judge0 execution workers (`/api/v1/submissions/*` returns `501`).
- **Live Contest Engine & WebSockets**: Real-time verdict streaming, contest registration persistence, and rating recalculation jobs.
