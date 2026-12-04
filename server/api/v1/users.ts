import { Router, type Response } from 'express';
import { DatabaseUnavailableError } from '../../db/prisma.ts';
import { requireAuth, type AuthenticatedRequest } from '../../middleware/auth.ts';
import type { AuthStore } from '../../types/auth.ts';
import {
  validateProfileUpdatePayload,
  validateSettingsUpdatePayload,
} from './validation.ts';

function handleUsersError(res: Response, error: unknown, fallback: string): void {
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

export function createUsersRouter(store: AuthStore): Router {
  const router = Router();

  router.get('/me/settings', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ settings: req.auth!.settings });
  });

  router.patch('/me/settings', requireAuth, async (req: AuthenticatedRequest, res) => {
    const parsed = validateSettingsUpdatePayload(req.body);
    if (!parsed.valid || !parsed.data) {
      res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Invalid user settings values.',
        errors: parsed.errors,
      });
      return;
    }

    try {
      const settings = await store.updateSettings(req.auth!.user.id, parsed.data);
      res.json({ settings });
    } catch (error) {
      handleUsersError(res, error, 'Failed to save user settings');
    }
  });

  router.patch('/me/profile', requireAuth, async (req: AuthenticatedRequest, res) => {
    const parsed = validateProfileUpdatePayload(req.body);
    if (!parsed.valid || !parsed.data) {
      res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Please correct the highlighted profile fields.',
        errors: parsed.errors,
      });
      return;
    }

    try {
      const user = await store.updateProfile(req.auth!.user.id, parsed.data);
      res.json({ user });
    } catch (error) {
      handleUsersError(res, error, 'Failed to update profile');
    }
  });

  router.get('/:username', async (req, res) => {
    const username = req.params.username?.trim();
    if (!username || !/^[a-zA-Z0-9_]{3,24}$/.test(username)) {
      res.status(404).json({
        error: 'USER_NOT_FOUND',
        message: 'No active profile matches that handle.',
      });
      return;
    }

    try {
      const profile = await store.findPublicProfileByUsername(username);
      if (!profile) {
        res.status(404).json({
          error: 'USER_NOT_FOUND',
          message: 'No active profile matches that handle.',
        });
        return;
      }
      res.json({ profile });
    } catch (error) {
      handleUsersError(res, error, 'Failed to load public profile');
    }
  });

  return router;
}
