import type { NextFunction, Request, Response } from 'express';
import { DatabaseUnavailableError } from '../db/prisma.ts';
import { clearSessionCookie, extractSessionTokenFromRequest, hashToken } from '../security/session.ts';
import type { AuthStore, RoleName, SafeUser, SafeUserSettings } from '../types/auth.ts';

export interface AuthContextPayload {
  sessionId: string;
  user: SafeUser;
  settings: SafeUserSettings;
}

export interface AuthenticatedRequest extends Request {
  auth?: AuthContextPayload;
}

export function createSessionMiddleware(store: AuthStore) {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    const rawToken = extractSessionTokenFromRequest(req);
    if (!rawToken) {
      next();
      return;
    }

    try {
      const tokenHash = hashToken(rawToken);
      const result = await store.findActiveSessionByTokenHash(tokenHash);
      if (!result) {
        clearSessionCookie(req, res);
        next();
        return;
      }

      if (!result.user.isActive) {
        await store.revokeSessionById(result.session.id);
        clearSessionCookie(req, res);
        next();
        return;
      }

      req.auth = {
        sessionId: result.session.id,
        user: result.user,
        settings: result.settings,
      };
      void store.touchSession(result.session.id);
      next();
    } catch (error) {
      if (error instanceof DatabaseUnavailableError) {
        res.status(503).json({
          error: error.code,
          message: error.message,
        });
        return;
      }
      next(error);
    }
  };
}

export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.auth) {
    res.status(401).json({
      error: 'UNAUTHENTICATED',
      message: 'Authentication is required to access this resource.',
    });
    return;
  }
  next();
}

export function requireRoles(...allowedRoles: RoleName[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.auth) {
      res.status(401).json({
        error: 'UNAUTHENTICATED',
        message: 'Authentication is required to access this resource.',
      });
      return;
    }

    const userRoles = new Set(req.auth.user.roles);
    const hasAllowedRole = allowedRoles.some((role) => userRoles.has(role));

    if (!hasAllowedRole) {
      res.status(403).json({
        error: 'FORBIDDEN',
        message: 'You do not have the required permissions for this action.',
      });
      return;
    }

    next();
  };
}
