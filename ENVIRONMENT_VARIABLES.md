# Environment Variables Reference

All runtime secrets and infrastructure connection strings must be configured via environment variables (never committed to source control). See `.env.example`.

| Variable | Phase | Required | Description |
| :--- | :--- | :--- | :--- |
| `PORT` | Phase 1 | No (default `3000`) | HTTP port for the Express + Vite server. |
| `APP_URL` | Phase 1 | No | Canonical hosted application URL (also used for CSRF origin matching). |
| `DATABASE_URL` | Phase 2 | Yes (for DB/Auth) | PostgreSQL connection string used by Prisma ORM. |
| `SESSION_SECRET` | Phase 2 | Recommended | Server-side secret used to pepper hashed session and reset tokens. |
| `SESSION_COOKIE_NAME` | Phase 2 | No (default `cc_session`) | Cookie name for HTTP-only session credentials. |
| `SESSION_TTL_DAYS` | Phase 2 | No (default `7`) | Session lifetime in days (1–30). |
| `SEED_ADMIN_EMAIL` | Phase 2 | For seed only | Email address for initial `ADMIN` user created by `prisma/seed.ts`. |
| `SEED_ADMIN_USERNAME` | Phase 2 | For seed only | Handle for initial `ADMIN` user created by `prisma/seed.ts`. |
| `SEED_ADMIN_PASSWORD` | Phase 2 | For seed only | Password (min 12 chars) for initial `ADMIN` account during `npm run db:seed`. |
| `SEED_SAMPLE_PASSWORD` | Phase 2 | Optional (seed) | Optional password (min 8 chars) to seed sample student/instructor accounts. |
| `REDIS_URL` | Phase 3 | Yes (Phase 3) | Redis connection string for caching and BullMQ queues. |
| `JUDGE0_API_URL` | Phase 3 | Yes (Phase 3) | Endpoint for isolated Judge0 code execution service. |
| `OBJECT_STORAGE_BUCKET` | Phase 3 | Optional | Bucket name for problem test files and learning assets. |
