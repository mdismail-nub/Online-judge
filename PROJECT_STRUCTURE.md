# Project Structure

```
/
├── .env.example                                  # Environment variable template (no secrets)
├── docker-compose.yml                            # PostgreSQL & Redis local stack blueprint
├── index.html                                    # HTML entry point & Google Fonts
├── metadata.json                                 # Application manifest metadata
├── package.json                                  # Scripts & dependencies
├── server.ts                                     # Express server entrypoint (trust proxy, cookies, /api/v1, Vite)
├── tsconfig.json                                 # Strict TypeScript configuration
├── vite.config.ts                                # Vite bundler configuration
├── prisma/
│   ├── schema.prisma                             # PostgreSQL + Prisma ORM schema (UUID + UTC)
│   ├── seed.ts                                   # Idempotent development/test seed script
│   └── migrations/
│       ├── migration_lock.toml
│       └── 20261204000000_phase2_auth_users/
│           └── migration.sql                     # Initial Phase 2 PostgreSQL migration
├── server/
│   ├── types/auth.ts                             # Backend auth, RBAC, settings, and AuthStore contracts
│   ├── db/
│   │   ├── prisma.ts                             # Lazy PrismaClient singleton & DB health check
│   │   └── prismaAuthStore.ts                    # Prisma-backed AuthStore implementation
│   ├── security/
│   │   ├── password.ts                           # Argon2id password hashing & verification
│   │   ├── session.ts                            # Opaque token generation, SHA-256 hashing & cookies
│   │   ├── csrf.ts                               # Origin & X-Requested-With CSRF protection
│   │   └── rateLimit.ts                          # Sliding-window auth rate limiter
│   ├── middleware/
│   │   └── auth.ts                               # Session attachment, requireAuth (401), requireRoles (403)
│   ├── api/v1/
│   │   ├── validation.ts                         # Server-side payload validation
│   │   ├── auth.ts                               # /api/v1/auth/* endpoints
│   │   ├── users.ts                              # /api/v1/users/* profile, settings, public lookup
│   │   ├── admin.ts                              # /api/v1/admin/* ADMIN-only user management
│   │   └── router.ts                             # Versioned REST API v1 composer & /health
│   ├── tests/
│   │   └── auth.test.ts                          # node:test auth, session, RBAC, CSRF, rate-limit suite
│   ├── judge/types.ts                            # Phase 3 Judge0-compatible execution interface
│   └── websocket/gateway.ts                      # Phase 3 WebSocket event contract
└── src/
    ├── App.tsx                                   # AuthProvider + protected/public React Router routes
    ├── context/AuthContext.tsx                   # Session hydration (/api/v1/auth/me) & auth actions
    ├── services/apiClient.ts                     # Fetch wrapper with credentials: include & CSRF header
    ├── components/
    │   ├── auth/ProtectedRoute.tsx               # Route guard with login redirect & 403 UI
    │   ├── ui/                                   # Reusable design system primitives
    │   ├── domain/                               # Problem, contest, profile, Monaco workspace components
    │   └── layout/                               # Navbar, Footer, GlobalSearchModal, AppShell
    └── pages/                                    # Route-level views (Auth, Dashboard, Profile, Settings, Admin, etc.)
```
