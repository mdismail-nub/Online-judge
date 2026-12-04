# System Architecture

## 1. Runtime Environment & Database Integration
- **Application Runtime**: Node.js `v22.23.5`, Express 4, Vite 8 (`vite.middlewares` in dev, `dist/` static serving in production), `tsx`.
- **Database Layer (`prisma/schema.prisma`, `server/db/`)**: Configured for PostgreSQL via `DATABASE_URL` and Prisma ORM v6. When `DATABASE_URL` is absent or PostgreSQL is unreachable, `/api/v1/health` accurately reports `capabilities.database: false` and database-backed endpoints return structured HTTP `503` responses without crashing or falling back to simulated client-side auth.
- **Monaco Editor**: Bundled locally via `monaco-editor` + Vite web workers inside `src/components/domain/CodeWorkspaceEditor.tsx` with no external CDN requests.

## 2. Security & Auth Architecture
1. **Password Hashing (`server/security/password.ts`)**: Uses `argon2` (`argon2id`, 64 MiB memory, 3 iterations, parallelism 1) plus dummy-hash verification on unknown identifiers to reduce timing differences.
2. **Sessions & Cookies (`server/security/session.ts`)**: Generates 256-bit random opaque tokens, stores only SHA-256 hashes (optionally peppered with `SESSION_SECRET`) in `UserSession`, and sets `HttpOnly` cookies (`SameSite=None; Secure; Partitioned` in HTTPS/iframe/localhost contexts, `SameSite=Lax` otherwise).
3. **CSRF Protection (`server/security/csrf.ts`)**: State-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`) verify `Origin` against `Host` / `X-Forwarded-Host` / `APP_URL` and check `X-Requested-With` on cookie-authenticated mutations.
4. **Rate Limiting (`server/security/rateLimit.ts`)**: Sliding-window rate limiter protecting `/api/v1/auth/*` endpoints with `429 RATE_LIMITED` and `Retry-After`.
5. **RBAC (`server/middleware/auth.ts`)**: `createSessionMiddleware` hydrates `req.auth`, `requireAuth` enforces `401`, and `requireRoles(...roles)` enforces `403` across `/api/v1/admin/*` routes.

## 3. Responsibility Separation
1. **Frontend (`src/`)**: React SPA, `AuthContext` backed by `/api/v1/auth/me`, `ProtectedRoute`, settings & profile editors, and Admin console UI. Never stores session tokens or secrets in `localStorage`.
2. **Backend API (`server/api/v1/`)**: Modular routers for `auth`, `users`, `admin`, and `health`, plus Phase 3 `501` boundaries for `/submissions/*`.
3. **Database Layer (`prisma/`, `server/db/`)**: `AuthStore` repository contract implemented by `PrismaAuthStore` for PostgreSQL transactions and safe error mapping.
4. **Judge & Realtime Blueprints (`server/judge/`, `server/websocket/`)**: Typed contracts reserved for Phase 3 BullMQ + Judge0 + WebSocket execution.
