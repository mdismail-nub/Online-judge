import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import type { AddressInfo } from 'node:net';
import cookieParser from 'cookie-parser';
import express from 'express';
import { createApiV1Router } from '../api/v1/router.ts';
import { ConflictError } from '../db/prisma.ts';
import { prismaAuthStore } from '../db/prismaAuthStore.ts';
import { hashPassword } from '../security/password.ts';
import { SlidingWindowRateLimiter } from '../security/rateLimit.ts';
import { hashToken } from '../security/session.ts';
import type {
  AdminUserDetail,
  AdminUsersQuery,
  AdminUsersResult,
  AuthStore,
  PublicUserProfile,
  RoleName,
  SafeUser,
  SafeUserSettings,
  SessionRecord,
  UserWithCredentials,
} from '../types/auth.ts';

interface StoredUserRow {
  id: string;
  username: string;
  email: string;
  fullName: string;
  passwordHash: string;
  avatarUrl: string | null;
  bio: string | null;
  country: string | null;
  university: string | null;
  rating: number;
  maxRating: number;
  roles: RoleName[];
  isActive: boolean;
  emailVerifiedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  settings: SafeUserSettings;
}

interface StoredResetToken {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  usedAt: Date | null;
}

/**
 * Isolated test-only implementation of AuthStore for deterministic automated API testing
 * without requiring an external PostgreSQL daemon in CI containers.
 */
class TestHarnessAuthStore implements AuthStore {
  public readonly users = new Map<string, StoredUserRow>();
  public readonly sessions = new Map<string, SessionRecord>();
  public readonly resetTokens = new Map<string, StoredResetToken>();

  private toSafeUser(row: StoredUserRow): SafeUser {
    return {
      id: row.id,
      username: row.username,
      email: row.email,
      fullName: row.fullName,
      avatarUrl: row.avatarUrl,
      bio: row.bio,
      country: row.country,
      university: row.university,
      rating: row.rating,
      maxRating: row.maxRating,
      roles: [...row.roles],
      isActive: row.isActive,
      emailVerifiedAt: row.emailVerifiedAt ? row.emailVerifiedAt.toISOString() : null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  public async seedUserWithRoles(input: {
    username: string;
    email: string;
    fullName: string;
    password: string;
    roles: RoleName[];
  }): Promise<SafeUser> {
    const id = crypto.randomUUID();
    const now = new Date();
    const row: StoredUserRow = {
      id,
      username: input.username,
      email: input.email.toLowerCase(),
      fullName: input.fullName,
      passwordHash: await hashPassword(input.password),
      avatarUrl: null,
      bio: null,
      country: null,
      university: null,
      rating: 1200,
      maxRating: 1200,
      roles: [...input.roles],
      isActive: true,
      emailVerifiedAt: null,
      createdAt: now,
      updatedAt: now,
      settings: {
        preferredLanguage: 'en',
        editorTheme: 'vs',
        editorFontSize: 14,
        preferredProgrammingLanguage: 'cpp17',
        emailContestReminders: true,
        emailProductUpdates: false,
        updatedAt: now.toISOString(),
      },
    };
    this.users.set(id, row);
    return this.toSafeUser(row);
  }

  public async findUserByEmailOrUsername(
    identifier: string
  ): Promise<UserWithCredentials | null> {
    const needle = identifier.trim().toLowerCase();
    for (const row of this.users.values()) {
      if (row.email.toLowerCase() === needle || row.username.toLowerCase() === needle) {
        return {
          user: this.toSafeUser(row),
          passwordHash: row.passwordHash,
          settings: { ...row.settings },
        };
      }
    }
    return null;
  }

  public async findUserById(
    userId: string
  ): Promise<{ user: SafeUser; settings: SafeUserSettings; passwordHash: string } | null> {
    const row = this.users.get(userId);
    if (!row) return null;
    return {
      user: this.toSafeUser(row),
      settings: { ...row.settings },
      passwordHash: row.passwordHash,
    };
  }

  public async findPublicProfileByUsername(
    username: string
  ): Promise<PublicUserProfile | null> {
    const needle = username.trim().toLowerCase();
    for (const row of this.users.values()) {
      if (row.isActive && row.username.toLowerCase() === needle) {
        return {
          username: row.username,
          fullName: row.fullName,
          avatarUrl: row.avatarUrl,
          bio: row.bio,
          country: row.country,
          university: row.university,
          rating: row.rating,
          maxRating: row.maxRating,
          roles: [...row.roles],
          createdAt: row.createdAt.toISOString(),
        };
      }
    }
    return null;
  }

  public async createUser(input: {
    username: string;
    email: string;
    fullName: string;
    passwordHash: string;
  }): Promise<{ user: SafeUser; settings: SafeUserSettings }> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const normalizedUsername = input.username.trim();
    for (const existing of this.users.values()) {
      if (existing.email.toLowerCase() === normalizedEmail) {
        throw new ConflictError('An account with this email address already exists.', 'email');
      }
      if (existing.username.toLowerCase() === normalizedUsername.toLowerCase()) {
        throw new ConflictError('This programmer handle is already taken.', 'username');
      }
    }

    const now = new Date();
    const id = crypto.randomUUID();
    const row: StoredUserRow = {
      id,
      username: normalizedUsername,
      email: normalizedEmail,
      fullName: input.fullName.trim(),
      passwordHash: input.passwordHash,
      avatarUrl: null,
      bio: null,
      country: null,
      university: null,
      rating: 1200,
      maxRating: 1200,
      roles: ['STUDENT'],
      isActive: true,
      emailVerifiedAt: null,
      createdAt: now,
      updatedAt: now,
      settings: {
        preferredLanguage: 'en',
        editorTheme: 'vs',
        editorFontSize: 14,
        preferredProgrammingLanguage: 'cpp17',
        emailContestReminders: true,
        emailProductUpdates: false,
        updatedAt: now.toISOString(),
      },
    };
    this.users.set(id, row);
    return { user: this.toSafeUser(row), settings: { ...row.settings } };
  }

  public async createSession(input: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
    userAgent: string | null;
    ipAddress: string | null;
  }): Promise<SessionRecord> {
    const now = new Date();
    const rec: SessionRecord = {
      id: crypto.randomUUID(),
      userId: input.userId,
      tokenHash: input.tokenHash,
      expiresAt: input.expiresAt,
      createdAt: now,
      lastSeenAt: now,
      revokedAt: null,
      userAgent: input.userAgent,
      ipAddress: input.ipAddress,
    };
    this.sessions.set(rec.tokenHash, rec);
    return rec;
  }

  public async findActiveSessionByTokenHash(tokenHash: string): Promise<{
    session: SessionRecord;
    user: SafeUser;
    settings: SafeUserSettings;
  } | null> {
    const session = this.sessions.get(tokenHash);
    if (!session || session.revokedAt || session.expiresAt <= new Date()) {
      return null;
    }
    const row = this.users.get(session.userId);
    if (!row) return null;
    return {
      session,
      user: this.toSafeUser(row),
      settings: { ...row.settings },
    };
  }

  public async touchSession(sessionId: string): Promise<void> {
    for (const session of this.sessions.values()) {
      if (session.id === sessionId) {
        session.lastSeenAt = new Date();
      }
    }
  }

  public async revokeSessionById(sessionId: string): Promise<void> {
    for (const session of this.sessions.values()) {
      if (session.id === sessionId && !session.revokedAt) {
        session.revokedAt = new Date();
      }
    }
  }

  public async revokeSessionByTokenHash(tokenHash: string): Promise<void> {
    const session = this.sessions.get(tokenHash);
    if (session && !session.revokedAt) {
      session.revokedAt = new Date();
    }
  }

  public async revokeAllUserSessions(
    userId: string,
    exceptSessionId?: string
  ): Promise<void> {
    const now = new Date();
    for (const session of this.sessions.values()) {
      if (
        session.userId === userId &&
        !session.revokedAt &&
        (!exceptSessionId || session.id !== exceptSessionId)
      ) {
        session.revokedAt = now;
      }
    }
  }

  public async updatePasswordHash(userId: string, newPasswordHash: string): Promise<void> {
    const row = this.users.get(userId);
    if (row) {
      row.passwordHash = newPasswordHash;
      row.updatedAt = new Date();
    }
  }

  public async createPasswordResetToken(input: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<void> {
    for (const existing of this.resetTokens.values()) {
      if (existing.userId === input.userId && !existing.usedAt) {
        existing.usedAt = new Date();
      }
    }
    this.resetTokens.set(input.tokenHash, {
      userId: input.userId,
      tokenHash: input.tokenHash,
      expiresAt: input.expiresAt,
      usedAt: null,
    });
  }

  public async consumePasswordResetToken(
    tokenHash: string,
    newPasswordHash: string
  ): Promise<{ userId: string } | null> {
    const rec = this.resetTokens.get(tokenHash);
    const now = new Date();
    if (!rec || rec.usedAt || rec.expiresAt <= now) {
      return null;
    }
    rec.usedAt = now;
    await this.updatePasswordHash(rec.userId, newPasswordHash);
    await this.revokeAllUserSessions(rec.userId);
    return { userId: rec.userId };
  }

  public async updateProfile(
    userId: string,
    input: {
      fullName?: string;
      bio?: string | null;
      country?: string | null;
      university?: string | null;
      avatarUrl?: string | null;
    }
  ): Promise<SafeUser> {
    const row = this.users.get(userId)!;
    if (input.fullName !== undefined) row.fullName = input.fullName;
    if (input.bio !== undefined) row.bio = input.bio;
    if (input.country !== undefined) row.country = input.country;
    if (input.university !== undefined) row.university = input.university;
    if (input.avatarUrl !== undefined) row.avatarUrl = input.avatarUrl;
    row.updatedAt = new Date();
    return this.toSafeUser(row);
  }

  public async updateSettings(
    userId: string,
    input: Partial<Omit<SafeUserSettings, 'updatedAt'>>
  ): Promise<SafeUserSettings> {
    const row = this.users.get(userId)!;
    row.settings = {
      ...row.settings,
      ...input,
      updatedAt: new Date().toISOString(),
    };
    return { ...row.settings };
  }

  public async listUsersForAdmin(query: AdminUsersQuery): Promise<AdminUsersResult> {
    const all = Array.from(this.users.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
    const activeCount = all.filter((u) => u.isActive).length;
    const inactiveCount = all.length - activeCount;

    const search = query.search?.trim().toLowerCase();
    const filtered = all.filter((u) => {
      if (
        search &&
        !u.username.toLowerCase().includes(search) &&
        !u.email.toLowerCase().includes(search) &&
        !u.fullName.toLowerCase().includes(search)
      ) {
        return false;
      }
      if (query.role && query.role !== 'ALL' && !u.roles.includes(query.role)) {
        return false;
      }
      if (query.status === 'active' && !u.isActive) return false;
      if (query.status === 'inactive' && u.isActive) return false;
      return true;
    });

    const start = (query.page - 1) * query.pageSize;
    const sliced = filtered.slice(start, start + query.pageSize);
    return {
      users: sliced.map((r) => this.toSafeUser(r)),
      totalItems: filtered.length,
      activeCount,
      inactiveCount,
    };
  }

  public async getAdminUserDetail(userId: string): Promise<AdminUserDetail | null> {
    const row = this.users.get(userId);
    if (!row) return null;
    const now = new Date();
    let activeSessionCount = 0;
    for (const s of this.sessions.values()) {
      if (s.userId === userId && !s.revokedAt && s.expiresAt > now) {
        activeSessionCount++;
      }
    }
    return {
      ...this.toSafeUser(row),
      settings: { ...row.settings },
      activeSessionCount,
    };
  }

  public async setUserActiveStatus(
    userId: string,
    isActive: boolean
  ): Promise<SafeUser | null> {
    const row = this.users.get(userId);
    if (!row) return null;
    row.isActive = isActive;
    row.updatedAt = new Date();
    if (!isActive) {
      await this.revokeAllUserSessions(userId);
    }
    return this.toSafeUser(row);
  }

  public async replaceUserRoles(
    userId: string,
    roles: RoleName[]
  ): Promise<SafeUser | null> {
    const row = this.users.get(userId);
    if (!row) return null;
    row.roles = [...roles];
    row.updatedAt = new Date();
    return this.toSafeUser(row);
  }

  public async countActiveAdmins(): Promise<number> {
    let count = 0;
    for (const row of this.users.values()) {
      if (row.isActive && row.roles.includes('ADMIN')) {
        count++;
      }
    }
    return count;
  }
}

function extractCookiePair(res: globalThis.Response): string {
  const setCookie = res.headers.get('set-cookie');
  assert.ok(setCookie, 'Expected Set-Cookie header on auth response');
  return setCookie.split(';')[0] ?? '';
}

async function createTestServer(options?: { maxAttemptsPerWindow?: number }) {
  const store = new TestHarnessAuthStore();
  const rateLimiter = new SlidingWindowRateLimiter();
  const app = express();
  app.set('trust proxy', 1);
  app.use(cookieParser());
  app.use(express.json());
  app.use(
    '/api/v1',
    createApiV1Router({
      store,
      checkDbHealth: async () => ({
        configured: true,
        connected: true,
        message: 'Test harness connected.',
        latencyMs: 1,
      }),
      authOptions: {
        rateLimiter,
        maxAttemptsPerWindow: options?.maxAttemptsPerWindow ?? 50,
        windowMs: 60_000,
      },
    })
  );

  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const srv = app.listen(0, '127.0.0.1', () => resolve(srv));
  });
  const addr = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${addr.port}/api/v1`;

  return {
    store,
    baseUrl,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  };
}

test('Phase 2 Auth, Session, Settings, and RBAC full flow', async (t) => {
  const ctx = await createTestServer();
  t.after(() => ctx.close());

  // Seed one ADMIN account directly in test harness
  const adminUser = await ctx.store.seedUserWithRoles({
    username: 'root_admin',
    email: 'admin@test.local',
    fullName: 'Root Admin',
    password: 'AdminStrongPassword123!',
    roles: ['ADMIN', 'STUDENT'],
  });

  // 1. Register valid user succeeds (201), sets HttpOnly cookie, assigns only STUDENT, omits passwordHash
  const regRes = await fetch(`${ctx.baseUrl}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'CompetitiveCoders',
    },
    body: JSON.stringify({
      username: 'nadia_coder',
      fullName: 'Nadia Karim',
      email: 'Nadia@Example.com',
      password: 'Password123!',
      roles: ['ADMIN'], // Must be ignored!
    }),
  });
  assert.equal(regRes.status, 201);
  const regSetCookie = regRes.headers.get('set-cookie') ?? '';
  assert.match(regSetCookie, /HttpOnly/i);
  assert.match(regSetCookie, /SameSite=/i);
  const regBody = (await regRes.json()) as {
    user: SafeUser & { passwordHash?: string };
    settings: SafeUserSettings;
  };
  assert.equal(regBody.user.username, 'nadia_coder');
  assert.equal(regBody.user.email, 'nadia@example.com');
  assert.deepEqual(regBody.user.roles, ['STUDENT']);
  assert.equal(regBody.user.passwordHash, undefined);
  const studentCookie = extractCookiePair(regRes);

  // 2. Duplicate registration rejected with 409; invalid inputs rejected with 400
  const dupRes = await fetch(`${ctx.baseUrl}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'CompetitiveCoders',
    },
    body: JSON.stringify({
      username: 'nadia_coder',
      fullName: 'Another User',
      email: 'other@example.com',
      password: 'Password123!',
    }),
  });
  assert.equal(dupRes.status, 409);

  const badRegRes = await fetch(`${ctx.baseUrl}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'CompetitiveCoders',
    },
    body: JSON.stringify({
      username: 'x',
      fullName: '',
      email: 'not-an-email',
      password: '123',
    }),
  });
  assert.equal(badRegRes.status, 400);

  // 3. Session persists across /auth/me; unauthenticated /auth/me returns 401
  const unauthMe = await fetch(`${ctx.baseUrl}/auth/me`);
  assert.equal(unauthMe.status, 401);

  const meRes = await fetch(`${ctx.baseUrl}/auth/me`, {
    headers: { Cookie: studentCookie },
  });
  assert.equal(meRes.status, 200);
  const meBody = (await meRes.json()) as { user: SafeUser };
  assert.equal(meBody.user.username, 'nadia_coder');

  // 4. Logout invalidates session so subsequent /auth/me returns 401
  const logoutRes = await fetch(`${ctx.baseUrl}/auth/logout`, {
    method: 'POST',
    headers: {
      Cookie: studentCookie,
      'X-Requested-With': 'CompetitiveCoders',
    },
  });
  assert.equal(logoutRes.status, 200);

  const postLogoutMe = await fetch(`${ctx.baseUrl}/auth/me`, {
    headers: { Cookie: studentCookie },
  });
  assert.equal(postLogoutMe.status, 401);

  // 5. Login succeeds with username OR email, fails with wrong password
  const badLogin = await fetch(`${ctx.baseUrl}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'CompetitiveCoders',
    },
    body: JSON.stringify({ identifier: 'nadia_coder', password: 'WrongPassword!' }),
  });
  assert.equal(badLogin.status, 401);

  const loginByHandle = await fetch(`${ctx.baseUrl}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'CompetitiveCoders',
    },
    body: JSON.stringify({ identifier: 'nadia_coder', password: 'Password123!' }),
  });
  assert.equal(loginByHandle.status, 200);
  const studentCookie2 = extractCookiePair(loginByHandle);

  // 6. Unauthenticated and non-admin access to protected & admin routes
  const unauthSettings = await fetch(`${ctx.baseUrl}/users/me/settings`);
  assert.equal(unauthSettings.status, 401);

  const studentAdminAccess = await fetch(`${ctx.baseUrl}/admin/users`, {
    headers: { Cookie: studentCookie2 },
  });
  assert.equal(studentAdminAccess.status, 403);

  const studentEscalate = await fetch(
    `${ctx.baseUrl}/admin/users/${regBody.user.id}/roles`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Cookie: studentCookie2,
        'X-Requested-With': 'CompetitiveCoders',
      },
      body: JSON.stringify({ roles: ['ADMIN'] }),
    }
  );
  assert.equal(studentEscalate.status, 403);

  // 7. CSRF protection blocks cookie-authenticated mutation missing Origin & X-Requested-With
  const csrfBlocked = await fetch(`${ctx.baseUrl}/users/me/settings`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Cookie: studentCookie2,
    },
    body: JSON.stringify({ editorTheme: 'vs-dark' }),
  });
  assert.equal(csrfBlocked.status, 403);

  // 8. Persistent UserSettings and Profile updates work for authenticated student
  const patchSettings = await fetch(`${ctx.baseUrl}/users/me/settings`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Cookie: studentCookie2,
      'X-Requested-With': 'CompetitiveCoders',
    },
    body: JSON.stringify({
      preferredLanguage: 'bn',
      editorTheme: 'vs-dark',
      editorFontSize: 16,
      preferredProgrammingLanguage: 'python3',
      emailContestReminders: false,
    }),
  });
  assert.equal(patchSettings.status, 200);

  const patchProfile = await fetch(`${ctx.baseUrl}/users/me/profile`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Cookie: studentCookie2,
      'X-Requested-With': 'CompetitiveCoders',
    },
    body: JSON.stringify({
      country: 'Bangladesh',
      university: 'Dhaka University',
      bio: 'Practicing dynamic programming and graph theory.',
    }),
  });
  assert.equal(patchProfile.status, 200);

  const meAfterUpdates = await fetch(`${ctx.baseUrl}/auth/me`, {
    headers: { Cookie: studentCookie2 },
  });
  const updatedMe = (await meAfterUpdates.json()) as {
    user: SafeUser;
    settings: SafeUserSettings;
  };
  assert.equal(updatedMe.user.country, 'Bangladesh');
  assert.equal(updatedMe.user.university, 'Dhaka University');
  assert.equal(updatedMe.settings.preferredLanguage, 'bn');
  assert.equal(updatedMe.settings.editorTheme, 'vs-dark');
  assert.equal(updatedMe.settings.editorFontSize, 16);
  assert.equal(updatedMe.settings.preferredProgrammingLanguage, 'python3');
  assert.equal(updatedMe.settings.emailContestReminders, false);

  // 9. Password change verifies current password and works on next login
  const changePwRes = await fetch(`${ctx.baseUrl}/auth/change-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: studentCookie2,
      'X-Requested-With': 'CompetitiveCoders',
    },
    body: JSON.stringify({
      currentPassword: 'Password123!',
      newPassword: 'NewStrongPassword456!',
    }),
  });
  assert.equal(changePwRes.status, 200);

  // Forgot password prevents user enumeration
  const forgotExisting = await fetch(`${ctx.baseUrl}/auth/forgot-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'CompetitiveCoders',
    },
    body: JSON.stringify({ email: 'nadia@example.com' }),
  });
  const forgotMissing = await fetch(`${ctx.baseUrl}/auth/forgot-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'CompetitiveCoders',
    },
    body: JSON.stringify({ email: 'nonexistent@example.com' }),
  });
  assert.equal(forgotExisting.status, 202);
  assert.equal(forgotMissing.status, 202);
  assert.deepEqual(await forgotExisting.json(), await forgotMissing.json());

  // Consume reset token flow
  const rawResetToken = 'test-reset-token-secret';
  await ctx.store.createPasswordResetToken({
    userId: regBody.user.id,
    tokenHash: hashToken(rawResetToken),
    expiresAt: new Date(Date.now() + 60_000),
  });
  const resetRes = await fetch(`${ctx.baseUrl}/auth/reset-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'CompetitiveCoders',
    },
    body: JSON.stringify({
      token: rawResetToken,
      newPassword: 'ResetPassword789!',
    }),
  });
  assert.equal(resetRes.status, 200);

  // 10. ADMIN login, list, search, role grant, and deactivation
  const adminLogin = await fetch(`${ctx.baseUrl}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'CompetitiveCoders',
    },
    body: JSON.stringify({
      identifier: adminUser.email,
      password: 'AdminStrongPassword123!',
    }),
  });
  assert.equal(adminLogin.status, 200);
  const adminCookie = extractCookiePair(adminLogin);

  const listRes = await fetch(`${ctx.baseUrl}/admin/users?search=nadia&role=STUDENT`, {
    headers: { Cookie: adminCookie },
  });
  assert.equal(listRes.status, 200);
  const listData = (await listRes.json()) as {
    users: SafeUser[];
    counts: { total: number; active: number; inactive: number };
  };
  assert.equal(listData.users.length, 1);
  assert.equal(listData.counts.total, 2);

  // Grant INSTRUCTOR + PROBLEM_SETTER roles
  const grantRes = await fetch(`${ctx.baseUrl}/admin/users/${regBody.user.id}/roles`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Cookie: adminCookie,
      'X-Requested-With': 'CompetitiveCoders',
    },
    body: JSON.stringify({ roles: ['STUDENT', 'INSTRUCTOR', 'PROBLEM_SETTER'] }),
  });
  assert.equal(grantRes.status, 200);
  const grantedBody = (await grantRes.json()) as { user: SafeUser };
  assert.deepEqual(grantedBody.user.roles, ['STUDENT', 'INSTRUCTOR', 'PROBLEM_SETTER']);

  // Deactivate user and confirm login is rejected with 403
  const deactivateRes = await fetch(
    `${ctx.baseUrl}/admin/users/${regBody.user.id}/status`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Cookie: adminCookie,
        'X-Requested-With': 'CompetitiveCoders',
      },
      body: JSON.stringify({ isActive: false }),
    }
  );
  assert.equal(deactivateRes.status, 200);

  const disabledLogin = await fetch(`${ctx.baseUrl}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'CompetitiveCoders',
    },
    body: JSON.stringify({ identifier: 'nadia_coder', password: 'ResetPassword789!' }),
  });
  assert.equal(disabledLogin.status, 403);
});

test('Auth rate limiter enforces 429 after exceeding window limit', async (t) => {
  const ctx = await createTestServer({ maxAttemptsPerWindow: 2 });
  t.after(() => ctx.close());

  for (let i = 0; i < 2; i++) {
    const res = await fetch(`${ctx.baseUrl}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'CompetitiveCoders',
      },
      body: JSON.stringify({ identifier: 'nobody', password: 'password123' }),
    });
    assert.equal(res.status, 401);
  }

  const limited = await fetch(`${ctx.baseUrl}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'CompetitiveCoders',
    },
    body: JSON.stringify({ identifier: 'nobody', password: 'password123' }),
  });
  assert.equal(limited.status, 429);
});

test('Real PrismaAuthStore handles missing DATABASE_URL gracefully with 503', async (t) => {
  const previousDbUrl = process.env.DATABASE_URL;
  delete process.env.DATABASE_URL;

  const app = express();
  app.use(cookieParser());
  app.use(express.json());
  app.use('/api/v1', createApiV1Router({ store: prismaAuthStore }));

  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const srv = app.listen(0, '127.0.0.1', () => resolve(srv));
  });
  t.after(async () => {
    if (previousDbUrl !== undefined) {
      process.env.DATABASE_URL = previousDbUrl;
    }
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
  });

  const addr = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${addr.port}/api/v1`;

  const healthRes = await fetch(`${baseUrl}/health`);
  assert.equal(healthRes.status, 200);
  const health = (await healthRes.json()) as {
    status: string;
    capabilities: { database: boolean; databaseConfigured: boolean };
  };
  assert.equal(health.capabilities.database, false);
  assert.equal(health.capabilities.databaseConfigured, false);

  const registerRes = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'CompetitiveCoders',
    },
    body: JSON.stringify({
      username: 'tester_one',
      fullName: 'Tester One',
      email: 'tester@example.com',
      password: 'Password123!',
    }),
  });
  assert.equal(registerRes.status, 503);
  const errBody = (await registerRes.json()) as { error: string };
  assert.equal(errBody.error, 'DATABASE_NOT_CONFIGURED');
});
