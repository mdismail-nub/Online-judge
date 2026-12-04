import { Router } from 'express';
import { checkDatabaseHealth, type DatabaseHealthStatus } from '../../db/prisma.ts';
import { prismaAuthStore } from '../../db/prismaAuthStore.ts';
import { createSessionMiddleware } from '../../middleware/auth.ts';
import { verifyCsrfForMutations } from '../../security/csrf.ts';
import type { AuthStore } from '../../types/auth.ts';
import { createAdminRouter } from './admin.ts';
import { createAuthRouter, type AuthRouterOptions } from './auth.ts';
import { createUsersRouter } from './users.ts';

export interface ApiV1RouterDependencies {
  store?: AuthStore;
  checkDbHealth?: () => Promise<DatabaseHealthStatus>;
  authOptions?: AuthRouterOptions;
}

export function createApiV1Router(deps: ApiV1RouterDependencies = {}): Router {
  const store = deps.store ?? prismaAuthStore;
  const getDbHealth = deps.checkDbHealth ?? checkDatabaseHealth;
  const router = Router();

  // CSRF check for cookie-authenticated mutations
  router.use(verifyCsrfForMutations);

  // Attach authenticated user/session when valid session cookie is present
  router.use(createSessionMiddleware(store));

  router.get('/health', async (_req, res) => {
    const db = await getDbHealth();
    res.json({
      service: 'competitive-coders-api',
      version: 'v1',
      phase: 'phase-2-auth-users',
      status: db.connected ? 'operational' : 'degraded',
      capabilities: {
        database: db.connected,
        databaseConfigured: db.configured,
        authentication: db.connected,
        remoteJudge: false,
        websocketStream: false,
      },
      database: {
        configured: db.configured,
        connected: db.connected,
        message: db.message,
        ...(db.latencyMs !== undefined ? { latencyMs: db.latencyMs } : {}),
      },
      timestamp: new Date().toISOString(),
    });
  });

  router.use('/auth', createAuthRouter(store, deps.authOptions));
  router.use('/users', createUsersRouter(store));
  router.use('/admin', createAdminRouter(store));

  // Phase 3+ Remote Judge endpoints remain explicitly 501 until BullMQ + Judge0 workers are connected
  router.post('/submissions/run', (_req, res) => {
    res.status(501).json({
      error: 'NOT_IMPLEMENTED',
      message:
        'Remote code execution is scheduled for Phase 3 (BullMQ + isolated Judge0 worker). Use local draft persistence in the workspace.',
    });
  });

  router.post('/submissions', (_req, res) => {
    res.status(501).json({
      error: 'NOT_IMPLEMENTED',
      message:
        'Remote submission judging and verdict persistence are scheduled for Phase 3.',
    });
  });

  return router;
}

export const apiV1Router = createApiV1Router();
