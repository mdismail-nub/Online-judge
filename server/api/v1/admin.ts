import { Router, type Response } from 'express';
import { DatabaseUnavailableError } from '../../db/prisma.ts';
import { requireRoles, type AuthenticatedRequest } from '../../middleware/auth.ts';
import { ALL_ROLES, type AuthStore, type RoleName } from '../../types/auth.ts';
import { isValidUuid, validateRolesArray } from './validation.ts';

function handleAdminError(res: Response, error: unknown, fallback: string): void {
  if (error instanceof DatabaseUnavailableError) {
    res.status(503).json({
      error: error.code,
      message: error.message,
    });
    return;
  }
  console.error(fallback, error);
  res.status(500).json({
    error: 'INTERNAL_ERROR',
    message: 'An unexpected server error occurred.',
  });
}

export function createAdminRouter(store: AuthStore): Router {
  const router = Router();

  // Every route under /api/v1/admin requires authenticated ADMIN role.
  router.use(requireRoles('ADMIN'));

  router.get('/users', async (req: AuthenticatedRequest, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : undefined;
    const rawRole = typeof req.query.role === 'string' ? req.query.role.trim() : 'ALL';
    const role: RoleName | 'ALL' =
      rawRole !== 'ALL' && (ALL_ROLES as readonly string[]).includes(rawRole)
        ? (rawRole as RoleName)
        : 'ALL';

    const rawStatus = typeof req.query.status === 'string' ? req.query.status.trim() : 'all';
    const status: 'all' | 'active' | 'inactive' =
      rawStatus === 'active' || rawStatus === 'inactive' ? rawStatus : 'all';

    const page = Math.max(1, Number.parseInt(String(req.query.page ?? '1'), 10) || 1);
    const pageSize = Math.min(
      50,
      Math.max(1, Number.parseInt(String(req.query.pageSize ?? '10'), 10) || 10)
    );

    try {
      const result = await store.listUsersForAdmin({
        search,
        role,
        status,
        page,
        pageSize,
      });

      const totalPages = Math.max(1, Math.ceil(result.totalItems / pageSize));
      res.json({
        users: result.users,
        pagination: {
          page: Math.min(page, totalPages),
          pageSize,
          totalItems: result.totalItems,
          totalPages,
        },
        counts: {
          total: result.activeCount + result.inactiveCount,
          active: result.activeCount,
          inactive: result.inactiveCount,
        },
      });
    } catch (error) {
      handleAdminError(res, error, 'Failed to list admin users');
    }
  });

  router.get('/users/:id', async (req: AuthenticatedRequest, res) => {
    const userId = req.params.id ?? '';
    if (!isValidUuid(userId)) {
      res.status(400).json({
        error: 'INVALID_USER_ID',
        message: 'User ID must be a valid UUID.',
      });
      return;
    }

    try {
      const user = await store.getAdminUserDetail(userId);
      if (!user) {
        res.status(404).json({
          error: 'USER_NOT_FOUND',
          message: 'User account not found.',
        });
        return;
      }
      res.json({ user });
    } catch (error) {
      handleAdminError(res, error, 'Failed to load user details');
    }
  });

  router.patch('/users/:id/status', async (req: AuthenticatedRequest, res) => {
    const userId = req.params.id ?? '';
    if (!isValidUuid(userId)) {
      res.status(400).json({
        error: 'INVALID_USER_ID',
        message: 'User ID must be a valid UUID.',
      });
      return;
    }

    const isActive =
      req.body && typeof req.body === 'object'
        ? (req.body as { isActive?: unknown }).isActive
        : undefined;
    if (typeof isActive !== 'boolean') {
      res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'isActive boolean value is required.',
      });
      return;
    }

    if (!isActive && req.auth!.user.id === userId) {
      res.status(400).json({
        error: 'SELF_DEACTIVATION_BLOCKED',
        message: 'Administrators cannot deactivate their own active session account.',
      });
      return;
    }

    try {
      if (!isActive) {
        const target = await store.getAdminUserDetail(userId);
        if (!target) {
          res.status(404).json({
            error: 'USER_NOT_FOUND',
            message: 'User account not found.',
          });
          return;
        }
        if (target.isActive && target.roles.includes('ADMIN')) {
          const activeAdmins = await store.countActiveAdmins();
          if (activeAdmins <= 1) {
            res.status(400).json({
              error: 'LAST_ADMIN_PROTECTED',
              message: 'Cannot deactivate the last active platform administrator.',
            });
            return;
          }
        }
      }

      const updated = await store.setUserActiveStatus(userId, isActive);
      if (!updated) {
        res.status(404).json({
          error: 'USER_NOT_FOUND',
          message: 'User account not found.',
        });
        return;
      }
      res.json({ user: updated });
    } catch (error) {
      handleAdminError(res, error, 'Failed to update user activation status');
    }
  });

  router.put('/users/:id/roles', async (req: AuthenticatedRequest, res) => {
    const userId = req.params.id ?? '';
    if (!isValidUuid(userId)) {
      res.status(400).json({
        error: 'INVALID_USER_ID',
        message: 'User ID must be a valid UUID.',
      });
      return;
    }

    const rawRoles =
      req.body && typeof req.body === 'object'
        ? (req.body as { roles?: unknown }).roles
        : undefined;
    const validated = validateRolesArray(rawRoles);
    if (!validated.valid || !validated.roles) {
      res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: validated.error ?? 'Invalid role assignment.',
      });
      return;
    }

    try {
      const target = await store.getAdminUserDetail(userId);
      if (!target) {
        res.status(404).json({
          error: 'USER_NOT_FOUND',
          message: 'User account not found.',
        });
        return;
      }

      const removingAdmin =
        target.roles.includes('ADMIN') && !validated.roles.includes('ADMIN');
      if (removingAdmin) {
        const activeAdmins = await store.countActiveAdmins();
        if (activeAdmins <= 1) {
          res.status(400).json({
            error: 'LAST_ADMIN_PROTECTED',
            message: 'Cannot revoke ADMIN role from the last active administrator.',
          });
          return;
        }
      }

      const updated = await store.replaceUserRoles(
        userId,
        validated.roles,
        req.auth!.user.id
      );
      if (!updated) {
        res.status(404).json({
          error: 'USER_NOT_FOUND',
          message: 'User account not found.',
        });
        return;
      }
      res.json({ user: updated });
    } catch (error) {
      handleAdminError(res, error, 'Failed to update user roles');
    }
  });

  return router;
}
