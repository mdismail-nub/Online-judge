import type { NextFunction, Request, Response } from 'express';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function normalizeHost(rawHost: string | undefined): string | null {
  if (!rawHost) return null;
  return rawHost.split(',')[0]?.trim().toLowerCase() || null;
}

function extractOriginHost(originHeader: string | undefined): string | null {
  if (!originHeader) return null;
  try {
    return new URL(originHeader).host.toLowerCase();
  } catch {
    return null;
  }
}

/**
 * CSRF protection for cookie-authenticated mutations:
 * 1. If an Origin header is present, its host must match X-Forwarded-Host, Host, or configured APP_URL host.
 * 2. Requires either a matching Origin header OR an explicit X-Requested-With header.
 */
export function verifyCsrfForMutations(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (SAFE_METHODS.has(req.method.toUpperCase())) {
    next();
    return;
  }

  const origin = req.get('origin');
  const forwardedHost = normalizeHost(req.get('x-forwarded-host'));
  const directHost = normalizeHost(req.get('host'));
  const appUrlHost = (() => {
    try {
      return process.env.APP_URL ? new URL(process.env.APP_URL).host.toLowerCase() : null;
    } catch {
      return null;
    }
  })();

  const allowedHosts = new Set(
    [forwardedHost, directHost, appUrlHost].filter((h): h is string => Boolean(h))
  );

  if (origin) {
    const originHost = extractOriginHost(origin);
    if (!originHost || !allowedHosts.has(originHost)) {
      res.status(403).json({
        error: 'CSRF_ORIGIN_MISMATCH',
        message: 'Request origin is not permitted for state-changing operations.',
      });
      return;
    }
    next();
    return;
  }

  const requestedWith = req.get('x-requested-with');
  if (requestedWith && requestedWith.trim().length > 0) {
    next();
    return;
  }

  // Allow non-cookie public auth entrypoints only when explicitly sent from tests or same-site without cookies,
  // but reject any cookie-carrying state-changing request missing Origin or X-Requested-With.
  if (req.headers.cookie) {
    res.status(403).json({
      error: 'CSRF_CHECK_FAILED',
      message: 'Missing Origin or X-Requested-With header on cookie-authenticated mutation.',
    });
    return;
  }

  next();
}
