# Implementation Roadmap (Phase 2 & Beyond)

## Phase 1: Foundation & Core UI (Completed)
- Modular React + TypeScript + Tailwind CSS v4 shell, 16 routes, problem archive filters, local Monaco editor workspace, contest schedules, and Bangla i18n scaffolding.

## Phase 2: Database, Authentication & User Management (Implemented — Requires Live PostgreSQL)
- PostgreSQL + Prisma ORM schema, initial SQL migration, and repeatable seed script.
- Registration, login (email or handle), logout, session management, password change, and password reset tokens.
- Multi-role RBAC (`STUDENT`, `INSTRUCTOR`, `PROBLEM_SETTER`, `CONTEST_ORGANIZER`, `MODERATOR`, `ADMIN`), protected routes, persistent `UserSettings`, and Admin User Management console.
- **External step when deploying**: Connect a PostgreSQL instance via `DATABASE_URL`, run `npm run db:migrate:deploy`, and configure an SMTP email provider for password reset delivery.

## Phase 3: Online Judge, Submissions & Contests
1. **Redis & BullMQ Queue**: Spin up Redis and BullMQ submission queues for asynchronous execution jobs.
2. **Judge0 Worker Integration**: Implement `IJudgeService` (`server/judge/types.ts`) against an isolated Judge0 instance to compile/execute `C++17`, `Python 3`, `Java 17`, and `C11` submissions against hidden test cases.
3. **WebSocket Gateway**: Implement `IWebSocketGateway` (`server/websocket/gateway.ts`) for live verdict streaming and real-time contest standings updates.
4. **Contest Engine**: Persistent contest registration, freeze/unfreeze scoreboard rules, ICPC penalty calculation, and Elo-style rating recalculation jobs.

## Phase 4: Organizations, Courses & Full Localization
1. **Organizations & Courses**: Multi-tenant club workspaces, instructor-managed assignments, quizzes, and object storage integration for problem PDFs and assets.
2. **Full Bangla (`bn`) Localization**: Complete Bangla translations across problem statements, editorial guides, and secondary UI strings.
