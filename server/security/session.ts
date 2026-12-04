import crypto from 'node:crypto';
import type { Request, Response } from 'express';

export const DEFAULT_COOKIE_NAME = 'cc_session';

export function getSessionCookieName(): string {
  return process.env.SESSION_COOKIE_NAME?.trim() || DEFAULT_COOKIE_NAME;
}

export function getSessionTtlMs(): number {
  const daysRaw = Number(process.env.SESSION_TTL_DAYS ?? 7);
  const days = Number.isFinite(daysRaw) && daysRaw > 0 && daysRaw <= 30 ? daysRaw : 7;
  return days * 24 * 60 * 60 * 1000;
}

export function generateOpaqueToken(): string {
  return crypto.randomBytes(32).toString('base64url');
}

export function hashToken(rawToken: string): string {
  const pepper = process.env.SESSION_SECRET?.trim() ?? '';
  return crypto
    .createHash('sha256')
    .update(pepper ? `${pepper}:${rawToken}` : rawToken)
    .digest('hex');
}

function buildCookieHeaderValue(
  name: string,
  value: string,
  maxAgeSeconds: number,
  options: { secure: boolean; sameSite: 'None' | 'Lax'; partitioned: boolean }
): string {
  const parts = [
    `${encodeURIComponent(name)}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${maxAgeSeconds}`,
    `SameSite=${options.sameSite}`,
  ];
  if (options.secure) {
    parts.push('Secure');
  }
  if (options.partitioned && options.secure) {
    parts.push('Partitioned');
  }
  return parts.join('; ');
}

function shouldUseCrossSiteIframeCookies(req: Request): boolean {
  // Behind HTTPS proxies (including AI Studio preview iframe) or production TLS,
  // emit SameSite=None; Secure; Partitioned. On plain http://localhost local dev,
  // Chromium still accepts Secure cookies on localhost, OR if forwarded proto is https.
  if (req.secure) return true;
  const proto = req.get('x-forwarded-proto');
  if (proto && proto.split(',')[0]?.trim() === 'https') return true;
  const host = (req.get('host') ?? '').toLowerCase();
  // Localhost is a potentially trustworthy origin in modern browsers, supporting Secure + SameSite=None
  if (host.startsWith('localhost:') || host === 'localhost' || host.startsWith('127.0.0.1')) {
    return true;
  }
  return process.env.NODE_ENV === 'production';
}

export function setSessionCookie(req: Request, res: Response, rawToken: string): void {
  const maxAgeSeconds = Math.floor(getSessionTtlMs() / 1000);
  const useSecureIframe = shouldUseCrossSiteIframeCookies(req);
  const header = buildCookieHeaderValue(getSessionCookieName(), rawToken, maxAgeSeconds, {
    secure: useSecureIframe,
    sameSite: useSecureIframe ? 'None' : 'Lax',
    partitioned: useSecureIframe,
  });
  res.append('Set-Cookie', header);
}

export function clearSessionCookie(req: Request, res: Response): void {
  const useSecureIframe = shouldUseCrossSiteIframeCookies(req);
  const header = buildCookieHeaderValue(getSessionCookieName(), '', 0, {
    secure: useSecureIframe,
    sameSite: useSecureIframe ? 'None' : 'Lax',
    partitioned: useSecureIframe,
  });
  res.append('Set-Cookie', header);
}

export function extractSessionTokenFromRequest(req: Request): string | null {
  const cookieName = getSessionCookieName();
  const cookies = (req as Request & { cookies?: Record<string, unknown> }).cookies;
  if (cookies && typeof cookies[cookieName] === 'string' && cookies[cookieName]) {
    return cookies[cookieName];
  }

  // Fallback header parsing if cookie-parser was bypassed in isolated tests
  const cookieHeader = req.headers.cookie;
  if (typeof cookieHeader === 'string') {
    for (const pair of cookieHeader.split(';')) {
      const idx = pair.indexOf('=');
      if (idx === -1) continue;
      const k = decodeURIComponent(pair.slice(0, idx).trim());
      if (k === cookieName) {
        const v = decodeURIComponent(pair.slice(idx + 1).trim());
        if (v) return v;
      }
    }
  }

  return null;
}
