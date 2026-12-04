# Competitive Coders

**Learn. Practice. Compete. Grow.**

Competitive Coders is a competitive programming and developer education ecosystem built for individual programmers, university students, programming clubs, instructors, and contest organizers.

## Current Phase Scope (Phase 2: Database, Authentication & User Management)
Building on Phase 1's UI and modular Express + Vite architecture, Phase 2 adds:
- **PostgreSQL + Prisma ORM Schema & Migrations**: UUID/UTC models for `User`, multi-role `UserRole`, `UserSession`, `UserSettings`, and `PasswordResetToken`, plus Phase 3+ domain blueprints.
- **Real Backend Authentication (`/api/v1/auth/*`)**: Registration, login by email or programmer handle, logout, session hydration (`/me`), password change, enumeration-safe forgot-password, and reset-password flows.
- **Security Hardening**: Argon2id password hashing, opaque SHA-256-hashed session tokens stored in `HttpOnly` cookies (`SameSite=None; Secure; Partitioned` in HTTPS/iframe contexts), CSRF protection (`Origin` + `X-Requested-With`), and sliding-window auth rate limiting.
- **Role-Based Access Control (RBAC)**: Multi-role support (`STUDENT`, `INSTRUCTOR`, `PROBLEM_SETTER`, `CONTEST_ORGANIZER`, `MODERATOR`, `ADMIN`) enforced on backend API routes and protected frontend routes (`/dashboard`, `/profile`, `/settings`, `/admin`).
- **Admin User Management Console (`/admin`)**: Search, role filtering, status filtering, pagination, user detail drawer, activation/deactivation, and role assignment for `ADMIN` users.
- **Persistent User Settings & Profile Editing**: Account settings (`preferredLanguage`, `editorTheme`, `editorFontSize`, `preferredProgrammingLanguage`, email notification preferences) synced with the Monaco code workspace and localization switcher.

## Technology Stack
- **Frontend**: React 19, TypeScript (strict mode), Tailwind CSS v4, React Router v7, Lucide Icons, Monaco Editor (`@monaco-editor/react` + `monaco-editor`)
- **Backend**: Node.js 22, Express 4, TypeScript (`tsx`), `argon2`, `cookie-parser`
- **Database**: PostgreSQL + Prisma ORM v6 (`prisma/schema.prisma`, `prisma/migrations/`)
- **Future Phases (Phase 3+)**: Redis + BullMQ (`docker-compose.yml`), Judge0 worker integration (`server/judge/types.ts`), WebSockets (`server/websocket/gateway.ts`)

## PostgreSQL & Prisma Setup
1. Provision PostgreSQL (for example via `docker compose up -d postgres` or a managed PostgreSQL instance).
2. Configure environment variables based on `.env.example`:
   - Set `DATABASE_URL="postgresql://postgres:postgres_dev_only@localhost:5432/competitive_coders?schema=public"`
   - Set `SESSION_SECRET` to a strong random secret
   - Optionally set `SEED_ADMIN_PASSWORD` (min 12 chars) and `SEED_SAMPLE_PASSWORD` (min 8 chars)
3. Generate Prisma Client and apply migrations:
   ```bash
   npm run db:generate
   npm run db:migrate:deploy
   ```
   For local schema iteration:
   ```bash
   npm run db:migrate:dev
   ```
4. Seed initial administrator and optional sample accounts:
   ```bash
   npm run db:seed
   ```

## Local Development & Verification
```bash
npm install
npm run dev
```

Run automated tests (Phase 1 pure logic + Phase 2 auth/session/RBAC integration harness):
```bash
npm test
```

Type-check and build:
```bash
npm run lint
npm run build
```

## Documentation Index
- `PROJECT_STRUCTURE.md` — Directory and file responsibilities
- `ARCHITECTURE.md` — System separation, security controls, and backend contracts
- `DEVELOPMENT_STATUS.md` — Verified functionality vs. external infrastructure requirements
- `IMPLEMENTATION_ROADMAP.md` — Roadmap for Phase 3+ online judge and contest engine
- `ENVIRONMENT_VARIABLES.md` — Environment variables reference
