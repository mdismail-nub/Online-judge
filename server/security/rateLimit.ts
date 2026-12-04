import type { NextFunction, Request, Response } from 'express';

interface RateLimitOptions {
  windowMs: number;
  maxRequests: number;
  keyPrefix: string;
}

export class SlidingWindowRateLimiter {
  private readonly hits = new Map<string, number[]>();

  public check(key: string, windowMs: number, maxRequests: number, now = Date.now()): {
    allowed: boolean;
    retryAfterSeconds: number;
    remaining: number;
  } {
    const cutoff = now - windowMs;
    const existing = (this.hits.get(key) ?? []).filter((ts) => ts > cutoff);

    if (existing.length >= maxRequests) {
      const oldest = existing[0] ?? now;
      const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
      this.hits.set(key, existing);
      return { allowed: false, retryAfterSeconds, remaining: 0 };
    }

    existing.push(now);
    this.hits.set(key, existing);
    return {
      allowed: true,
      retryAfterSeconds: 0,
      remaining: Math.max(0, maxRequests - existing.length),
    };
  }

  public reset(): void {
    this.hits.clear();
  }
}

export function createRateLimitMiddleware(
  limiter: SlidingWindowRateLimiter,
  options: RateLimitOptions
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${options.keyPrefix}:${clientIp}`;
    const result = limiter.check(key, options.windowMs, options.maxRequests);

    res.setHeader('X-RateLimit-Limit', String(options.maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(result.remaining));

    if (!result.allowed) {
      res.setHeader('Retry-After', String(result.retryAfterSeconds));
      res.status(429).json({
        error: 'RATE_LIMITED',
        message: `Too many authentication attempts. Please try again in ${result.retryAfterSeconds} seconds.`,
      });
      return;
    }

    next();
  };
}
