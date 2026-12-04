import { Router, type Response } from 'express';
import { ConflictError, DatabaseUnavailableError } from '../../db/prisma.ts';
import { requireAuth, type AuthenticatedRequest } from '../../middleware/auth.ts';
import { hashPassword, verifyDummyPassword, verifyPassword } from '../../security/password.ts';
import {
  createRateLimitMiddleware,
  SlidingWindowRateLimiter,
} from '../../security/rateLimit.ts';
import {
  clearSessionCookie,
  extractSessionTokenFromRequest,
  generateOpaqueToken,
  getSessionTtlMs,
  hashToken,
  setSessionCookie,
} from '../../security/session.ts';
import type { AuthStore } from '../../types/auth.ts';
import {
  validateChangePasswordPayload,
  validateLoginPayload,
  validateRegistrationPayload,
} from './validation.ts';

function handleRouteError(res: Response, error: unknown, fallback: string): void {
  if (error instanceof DatabaseUnavailableError) {
    res.status(503).json({
      error: error.code,
      message: error.message,
    });
    return;
  }
  if (error instanceof ConflictError) {
    res.status(409).json({
      error: 'CONFLICT',
      field: error.field,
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

export interface AuthRouterOptions {
  rateLimiter?: SlidingWindowRateLimiter;
  maxAttemptsPerWindow?: number;
  windowMs?: number;
}

export function createAuthRouter(store: AuthStore, options: AuthRouterOptions = {}): Router {
  const router = Router();
  const limiter = options.rateLimiter ?? new SlidingWindowRateLimiter();
  const authRateLimit = createRateLimitMiddleware(limiter, {
    keyPrefix: 'auth',
    maxRequests: options.maxAttemptsPerWindow ?? 20,
    windowMs: options.windowMs ?? 15 * 60 * 1000,
  });

  router.post('/register', authRateLimit, async (req: AuthenticatedRequest, res) => {
    const parsed = validateRegistrationPayload(req.body);
    if (!parsed.valid || !parsed.data) {
      res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Please correct the highlighted registration fields.',
        errors: parsed.errors,
      });
      return;
    }

    try {
      const passwordHash = await hashPassword(parsed.data.password);
      // Always assigns default STUDENT role inside AuthStore.createUser; ignores any client-provided roles.
      const { user, settings } = await store.createUser({
        username: parsed.data.username,
        email: parsed.data.email,
        fullName: parsed.data.fullName,
        passwordHash,
      });

      const rawToken = generateOpaqueToken();
      const expiresAt = new Date(Date.now() + getSessionTtlMs());
      await store.createSession({
        userId: user.id,
        tokenHash: hashToken(rawToken),
        expiresAt,
        userAgent: req.get('user-agent') ?? null,
        ipAddress: req.ip ?? null,
      });

      setSessionCookie(req, res, rawToken);
      res.status(201).json({
        user,
        settings,
      });
    } catch (error) {
      handleRouteError(res, error, 'Registration failed');
    }
  });

  router.post('/login', authRateLimit, async (req: AuthenticatedRequest, res) => {
    const parsed = validateLoginPayload(req.body);
    if (!parsed.valid || !parsed.data) {
      res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Enter your email or handle and password.',
        errors: parsed.errors,
      });
      return;
    }

    try {
      const found = await store.findUserByEmailOrUsername(parsed.data.identifier);
      if (!found) {
        await verifyDummyPassword(parsed.data.password);
        res.status(401).json({
          error: 'INVALID_CREDENTIALS',
          message: 'Invalid email/handle or password.',
        });
        return;
      }

      const passwordMatches = await verifyPassword(found.passwordHash, parsed.data.password);
      if (!passwordMatches) {
        res.status(401).json({
          error: 'INVALID_CREDENTIALS',
          message: 'Invalid email/handle or password.',
        });
        return;
      }

      if (!found.user.isActive) {
        res.status(403).json({
          error: 'ACCOUNT_DISABLED',
          message: 'This account has been deactivated by an administrator.',
        });
        return;
      }

      const rawToken = generateOpaqueToken();
      const expiresAt = new Date(Date.now() + getSessionTtlMs());
      await store.createSession({
        userId: found.user.id,
        tokenHash: hashToken(rawToken),
        expiresAt,
        userAgent: req.get('user-agent') ?? null,
        ipAddress: req.ip ?? null,
      });

      setSessionCookie(req, res, rawToken);
      res.json({
        user: found.user,
        settings: found.settings,
      });
    } catch (error) {
      handleRouteError(res, error, 'Login failed');
    }
  });

  router.post('/logout', async (req: AuthenticatedRequest, res) => {
    try {
      const rawToken = extractSessionTokenFromRequest(req);
      if (rawToken) {
        await store.revokeSessionByTokenHash(hashToken(rawToken));
      }
      clearSessionCookie(req, res);
      res.json({ ok: true, message: 'Signed out successfully.' });
    } catch (error) {
      clearSessionCookie(req, res);
      handleRouteError(res, error, 'Logout failed');
    }
  });

  router.get('/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({
      user: req.auth!.user,
      settings: req.auth!.settings,
    });
  });

  router.post('/change-password', requireAuth, authRateLimit, async (req: AuthenticatedRequest, res) => {
    const parsed = validateChangePasswordPayload(req.body);
    if (!parsed.valid || !parsed.data) {
      res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Please correct the password fields.',
        errors: parsed.errors,
      });
      return;
    }

    try {
      const account = await store.findUserById(req.auth!.user.id);
      if (!account) {
        res.status(401).json({
          error: 'UNAUTHENTICATED',
          message: 'Account not found.',
        });
        return;
      }

      const currentMatches = await verifyPassword(
        account.passwordHash,
        parsed.data.currentPassword
      );
      if (!currentMatches) {
        res.status(401).json({
          error: 'INVALID_CURRENT_PASSWORD',
          message: 'Current password is incorrect.',
        });
        return;
      }

      const newHash = await hashPassword(parsed.data.newPassword);
      await store.updatePasswordHash(account.user.id, newHash);
      // Invalidate all other sessions so stolen sessions cannot persist after password change
      await store.revokeAllUserSessions(account.user.id, req.auth!.sessionId);

      res.json({
        ok: true,
        message: 'Password updated and other active sessions revoked.',
      });
    } catch (error) {
      handleRouteError(res, error, 'Change password failed');
    }
  });

  router.post('/forgot-password', authRateLimit, async (req: AuthenticatedRequest, res) => {
    const email =
      req.body && typeof req.body === 'object' && typeof (req.body as { email?: unknown }).email === 'string'
        ? (req.body as { email: string }).email.trim().toLowerCase()
        : '';

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Enter a valid email address.',
        errors: { email: 'Enter a valid email address.' },
      });
      return;
    }

    try {
      const found = await store.findUserByEmailOrUsername(email);
      if (found && found.user.isActive && found.user.email.toLowerCase() === email) {
        const rawResetToken = generateOpaqueToken();
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
        await store.createPasswordResetToken({
          userId: found.user.id,
          tokenHash: hashToken(rawResetToken),
          expiresAt,
        });
      }

      // Enumeration-safe generic response; never leaks account existence or raw reset tokens.
      res.status(202).json({
        ok: true,
        emailDeliveryConfigured: false,
        message:
          'If an active account matches that email, a reset token has been recorded. Note: automated email delivery is not configured in this environment (SMTP provider required).',
      });
    } catch (error) {
      handleRouteError(res, error, 'Forgot password failed');
    }
  });

  router.post('/reset-password', authRateLimit, async (req: AuthenticatedRequest, res) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const token = typeof body.token === 'string' ? body.token.trim() : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

    const errors: Record<string, string> = {};
    if (!token) errors.token = 'Reset token is required.';
    if (!newPassword || newPassword.length < 8 || newPassword.length > 128) {
      errors.newPassword = 'New password must be between 8 and 128 characters.';
    }

    if (Object.keys(errors).length > 0) {
      res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Provide a valid reset token and new password.',
        errors,
      });
      return;
    }

    try {
      const newHash = await hashPassword(newPassword);
      const consumed = await store.consumePasswordResetToken(hashToken(token), newHash);
      if (!consumed) {
        res.status(400).json({
          error: 'INVALID_OR_EXPIRED_TOKEN',
          message: 'Password reset token is invalid or has expired.',
        });
        return;
      }

      clearSessionCookie(req, res);
      res.json({
        ok: true,
        message: 'Password has been reset. Please sign in with your new password.',
      });
    } catch (error) {
      handleRouteError(res, error, 'Reset password failed');
    }
  });

  return router;
}
