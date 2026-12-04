import { Prisma, RoleName as PrismaRoleName } from '@prisma/client';
import type {
  AdminUserDetail,
  AdminUsersQuery,
  AdminUsersResult,
  AuthStore,
  EditorTheme,
  PreferredLanguage,
  PreferredProgrammingLanguage,
  PublicUserProfile,
  RoleName,
  SafeUser,
  SafeUserSettings,
  SessionRecord,
  UserWithCredentials,
} from '../types/auth.ts';
import {
  ConflictError,
  DatabaseUnavailableError,
  getPrisma,
  isPrismaConnectivityError,
} from './prisma.ts';

type PrismaUserWithRelations = Prisma.UserGetPayload<{
  include: { roles: true; settings: true };
}>;

function mapSettings(
  settings: Prisma.UserSettingsGetPayload<Record<string, never>> | null
): SafeUserSettings {
  return {
    preferredLanguage: (settings?.preferredLanguage === 'bn' ? 'bn' : 'en') as PreferredLanguage,
    editorTheme: (settings?.editorTheme === 'vs-dark' ? 'vs-dark' : 'vs') as EditorTheme,
    editorFontSize: settings?.editorFontSize ?? 14,
    preferredProgrammingLanguage: (['cpp17', 'python3', 'java17', 'c11'].includes(
      settings?.preferredProgrammingLanguage ?? ''
    )
      ? settings?.preferredProgrammingLanguage
      : 'cpp17') as PreferredProgrammingLanguage,
    emailContestReminders: settings?.emailContestReminders ?? true,
    emailProductUpdates: settings?.emailProductUpdates ?? false,
    updatedAt: (settings?.updatedAt ?? new Date()).toISOString(),
  };
}

function mapSafeUser(user: PrismaUserWithRelations): SafeUser {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    fullName: user.fullName,
    avatarUrl: user.avatarUrl ?? null,
    bio: user.bio ?? null,
    country: user.country ?? null,
    university: user.university ?? null,
    rating: user.rating,
    maxRating: user.maxRating,
    roles: user.roles.map((r) => r.role as RoleName),
    isActive: user.isActive,
    emailVerifiedAt: user.emailVerifiedAt ? user.emailVerifiedAt.toISOString() : null,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

function wrapDbError(error: unknown, fallbackMessage: string): never {
  if (error instanceof ConflictError || error instanceof DatabaseUnavailableError) {
    throw error;
  }
  if (isPrismaConnectivityError(error)) {
    throw new DatabaseUnavailableError(
      'Database service is currently unavailable. Verify DATABASE_URL and PostgreSQL migrations.',
      'DATABASE_UNAVAILABLE',
      error
    );
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    const target = Array.isArray(error.meta?.target)
      ? error.meta.target.join(',')
      : String(error.meta?.target ?? '');
    if (target.includes('email')) {
      throw new ConflictError('An account with this email address already exists.', 'email');
    }
    if (target.includes('username')) {
      throw new ConflictError('This programmer handle is already taken.', 'username');
    }
    throw new ConflictError('A unique field conflicts with an existing record.');
  }
  console.error(fallbackMessage, error);
  throw new Error(fallbackMessage, { cause: error });
}

export class PrismaAuthStore implements AuthStore {
  public async findUserByEmailOrUsername(
    identifier: string
  ): Promise<UserWithCredentials | null> {
    const normalized = identifier.trim().toLowerCase();
    try {
      const prisma = getPrisma();
      const user = await prisma.user.findFirst({
        where: {
          OR: [
            { email: { equals: normalized, mode: 'insensitive' } },
            { username: { equals: normalized, mode: 'insensitive' } },
          ],
        },
        include: { roles: true, settings: true },
      });
      if (!user) return null;
      return {
        user: mapSafeUser(user),
        passwordHash: user.passwordHash,
        settings: mapSettings(user.settings),
      };
    } catch (error) {
      wrapDbError(error, 'Failed to query user by identifier.');
    }
  }

  public async findUserById(
    userId: string
  ): Promise<{ user: SafeUser; settings: SafeUserSettings; passwordHash: string } | null> {
    try {
      const prisma = getPrisma();
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { roles: true, settings: true },
      });
      if (!user) return null;
      return {
        user: mapSafeUser(user),
        settings: mapSettings(user.settings),
        passwordHash: user.passwordHash,
      };
    } catch (error) {
      wrapDbError(error, 'Failed to load user by ID.');
    }
  }

  public async findPublicProfileByUsername(
    username: string
  ): Promise<PublicUserProfile | null> {
    try {
      const prisma = getPrisma();
      const user = await prisma.user.findFirst({
        where: {
          username: { equals: username.trim(), mode: 'insensitive' },
          isActive: true,
        },
        include: { roles: true },
      });
      if (!user) return null;
      return {
        username: user.username,
        fullName: user.fullName,
        avatarUrl: user.avatarUrl ?? null,
        bio: user.bio ?? null,
        country: user.country ?? null,
        university: user.university ?? null,
        rating: user.rating,
        maxRating: user.maxRating,
        roles: user.roles.map((r) => r.role as RoleName),
        createdAt: user.createdAt.toISOString(),
      };
    } catch (error) {
      wrapDbError(error, 'Failed to load public profile.');
    }
  }

  public async createUser(input: {
    username: string;
    email: string;
    fullName: string;
    passwordHash: string;
  }): Promise<{ user: SafeUser; settings: SafeUserSettings }> {
    try {
      const prisma = getPrisma();
      const created = await prisma.user.create({
        data: {
          username: input.username.trim(),
          email: input.email.trim().toLowerCase(),
          fullName: input.fullName.trim(),
          passwordHash: input.passwordHash,
          isActive: true,
          roles: {
            create: [{ role: PrismaRoleName.STUDENT }],
          },
          settings: {
            create: {
              preferredLanguage: 'en',
              editorTheme: 'vs',
              editorFontSize: 14,
              preferredProgrammingLanguage: 'cpp17',
              emailContestReminders: true,
              emailProductUpdates: false,
            },
          },
        },
        include: { roles: true, settings: true },
      });

      return {
        user: mapSafeUser(created),
        settings: mapSettings(created.settings),
      };
    } catch (error) {
      wrapDbError(error, 'Failed to create user account.');
    }
  }

  public async createSession(input: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
    userAgent: string | null;
    ipAddress: string | null;
  }): Promise<SessionRecord> {
    try {
      const prisma = getPrisma();
      const session = await prisma.userSession.create({
        data: {
          userId: input.userId,
          tokenHash: input.tokenHash,
          expiresAt: input.expiresAt,
          userAgent: input.userAgent?.slice(0, 512) ?? null,
          ipAddress: input.ipAddress?.slice(0, 64) ?? null,
        },
      });
      return session;
    } catch (error) {
      wrapDbError(error, 'Failed to persist user session.');
    }
  }

  public async findActiveSessionByTokenHash(tokenHash: string): Promise<{
    session: SessionRecord;
    user: SafeUser;
    settings: SafeUserSettings;
  } | null> {
    try {
      const prisma = getPrisma();
      const record = await prisma.userSession.findUnique({
        where: { tokenHash },
        include: {
          user: {
            include: { roles: true, settings: true },
          },
        },
      });

      if (!record) return null;
      if (record.revokedAt || record.expiresAt <= new Date()) {
        return null;
      }

      return {
        session: {
          id: record.id,
          userId: record.userId,
          tokenHash: record.tokenHash,
          expiresAt: record.expiresAt,
          createdAt: record.createdAt,
          lastSeenAt: record.lastSeenAt,
          revokedAt: record.revokedAt,
          userAgent: record.userAgent,
          ipAddress: record.ipAddress,
        },
        user: mapSafeUser(record.user),
        settings: mapSettings(record.user.settings),
      };
    } catch (error) {
      wrapDbError(error, 'Failed to verify active session.');
    }
  }

  public async touchSession(sessionId: string): Promise<void> {
    try {
      const prisma = getPrisma();
      await prisma.userSession.update({
        where: { id: sessionId },
        data: { lastSeenAt: new Date() },
      });
    } catch {
      // Non-fatal touch failure
    }
  }

  public async revokeSessionById(sessionId: string): Promise<void> {
    try {
      const prisma = getPrisma();
      await prisma.userSession.updateMany({
        where: { id: sessionId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    } catch (error) {
      wrapDbError(error, 'Failed to revoke session.');
    }
  }

  public async revokeSessionByTokenHash(tokenHash: string): Promise<void> {
    try {
      const prisma = getPrisma();
      await prisma.userSession.updateMany({
        where: { tokenHash, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    } catch (error) {
      wrapDbError(error, 'Failed to revoke session by token.');
    }
  }

  public async revokeAllUserSessions(userId: string, exceptSessionId?: string): Promise<void> {
    try {
      const prisma = getPrisma();
      await prisma.userSession.updateMany({
        where: {
          userId,
          revokedAt: null,
          ...(exceptSessionId ? { id: { not: exceptSessionId } } : {}),
        },
        data: { revokedAt: new Date() },
      });
    } catch (error) {
      wrapDbError(error, 'Failed to revoke user sessions.');
    }
  }

  public async updatePasswordHash(userId: string, newPasswordHash: string): Promise<void> {
    try {
      const prisma = getPrisma();
      await prisma.user.update({
        where: { id: userId },
        data: { passwordHash: newPasswordHash },
      });
    } catch (error) {
      wrapDbError(error, 'Failed to update password hash.');
    }
  }

  public async createPasswordResetToken(input: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<void> {
    try {
      const prisma = getPrisma();
      await prisma.$transaction([
        prisma.passwordResetToken.updateMany({
          where: { userId: input.userId, usedAt: null },
          data: { usedAt: new Date() },
        }),
        prisma.passwordResetToken.create({
          data: {
            userId: input.userId,
            tokenHash: input.tokenHash,
            expiresAt: input.expiresAt,
          },
        }),
      ]);
    } catch (error) {
      wrapDbError(error, 'Failed to create password reset token.');
    }
  }

  public async consumePasswordResetToken(
    tokenHash: string,
    newPasswordHash: string
  ): Promise<{ userId: string } | null> {
    try {
      const prisma = getPrisma();
      return await prisma.$transaction(async (tx) => {
        const record = await tx.passwordResetToken.findUnique({
          where: { tokenHash },
        });
        const now = new Date();
        if (!record || record.usedAt || record.expiresAt <= now) {
          return null;
        }
        await tx.passwordResetToken.update({
          where: { id: record.id },
          data: { usedAt: now },
        });
        await tx.user.update({
          where: { id: record.userId },
          data: { passwordHash: newPasswordHash },
        });
        await tx.userSession.updateMany({
          where: { userId: record.userId, revokedAt: null },
          data: { revokedAt: now },
        });
        return { userId: record.userId };
      });
    } catch (error) {
      wrapDbError(error, 'Failed to reset password.');
    }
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
    try {
      const prisma = getPrisma();
      const updated = await prisma.user.update({
        where: { id: userId },
        data: {
          ...(input.fullName !== undefined ? { fullName: input.fullName } : {}),
          ...(input.bio !== undefined ? { bio: input.bio } : {}),
          ...(input.country !== undefined ? { country: input.country } : {}),
          ...(input.university !== undefined ? { university: input.university } : {}),
          ...(input.avatarUrl !== undefined ? { avatarUrl: input.avatarUrl } : {}),
        },
        include: { roles: true, settings: true },
      });
      return mapSafeUser(updated);
    } catch (error) {
      wrapDbError(error, 'Failed to update profile.');
    }
  }

  public async updateSettings(
    userId: string,
    input: Partial<Omit<SafeUserSettings, 'updatedAt'>>
  ): Promise<SafeUserSettings> {
    try {
      const prisma = getPrisma();
      const saved = await prisma.userSettings.upsert({
        where: { userId },
        create: {
          userId,
          preferredLanguage: input.preferredLanguage ?? 'en',
          editorTheme: input.editorTheme ?? 'vs',
          editorFontSize: input.editorFontSize ?? 14,
          preferredProgrammingLanguage: input.preferredProgrammingLanguage ?? 'cpp17',
          emailContestReminders: input.emailContestReminders ?? true,
          emailProductUpdates: input.emailProductUpdates ?? false,
        },
        update: {
          ...(input.preferredLanguage !== undefined
            ? { preferredLanguage: input.preferredLanguage }
            : {}),
          ...(input.editorTheme !== undefined ? { editorTheme: input.editorTheme } : {}),
          ...(input.editorFontSize !== undefined
            ? { editorFontSize: input.editorFontSize }
            : {}),
          ...(input.preferredProgrammingLanguage !== undefined
            ? { preferredProgrammingLanguage: input.preferredProgrammingLanguage }
            : {}),
          ...(input.emailContestReminders !== undefined
            ? { emailContestReminders: input.emailContestReminders }
            : {}),
          ...(input.emailProductUpdates !== undefined
            ? { emailProductUpdates: input.emailProductUpdates }
            : {}),
        },
      });
      return mapSettings(saved);
    } catch (error) {
      wrapDbError(error, 'Failed to persist user settings.');
    }
  }

  public async listUsersForAdmin(query: AdminUsersQuery): Promise<AdminUsersResult> {
    try {
      const prisma = getPrisma();
      const search = query.search?.trim();
      const where: Prisma.UserWhereInput = {
        ...(search
          ? {
              OR: [
                { username: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
                { fullName: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
        ...(query.role && query.role !== 'ALL'
          ? {
              roles: {
                some: { role: query.role as PrismaRoleName },
              },
            }
          : {}),
        ...(query.status === 'active'
          ? { isActive: true }
          : query.status === 'inactive'
          ? { isActive: false }
          : {}),
      };

      const skip = Math.max(0, (query.page - 1) * query.pageSize);
      const [users, totalItems, activeCount, inactiveCount] = await Promise.all([
        prisma.user.findMany({
          where,
          include: { roles: true, settings: true },
          orderBy: { createdAt: 'desc' },
          skip,
          take: query.pageSize,
        }),
        prisma.user.count({ where }),
        prisma.user.count({ where: { isActive: true } }),
        prisma.user.count({ where: { isActive: false } }),
      ]);

      return {
        users: users.map(mapSafeUser),
        totalItems,
        activeCount,
        inactiveCount,
      };
    } catch (error) {
      wrapDbError(error, 'Failed to list users.');
    }
  }

  public async getAdminUserDetail(userId: string): Promise<AdminUserDetail | null> {
    try {
      const prisma = getPrisma();
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          roles: true,
          settings: true,
          _count: {
            select: {
              sessions: {
                where: {
                  revokedAt: null,
                  expiresAt: { gt: new Date() },
                },
              },
            },
          },
        },
      });
      if (!user) return null;
      return {
        ...mapSafeUser(user),
        settings: mapSettings(user.settings),
        activeSessionCount: user._count.sessions,
      };
    } catch (error) {
      wrapDbError(error, 'Failed to load user details.');
    }
  }

  public async setUserActiveStatus(
    userId: string,
    isActive: boolean
  ): Promise<SafeUser | null> {
    try {
      const prisma = getPrisma();
      return await prisma.$transaction(async (tx) => {
        const existing = await tx.user.findUnique({ where: { id: userId } });
        if (!existing) return null;

        const updated = await tx.user.update({
          where: { id: userId },
          data: { isActive },
          include: { roles: true, settings: true },
        });

        if (!isActive) {
          await tx.userSession.updateMany({
            where: { userId, revokedAt: null },
            data: { revokedAt: new Date() },
          });
        }

        return mapSafeUser(updated);
      });
    } catch (error) {
      wrapDbError(error, 'Failed to update account activation status.');
    }
  }

  public async replaceUserRoles(
    userId: string,
    roles: RoleName[],
    grantedBy: string
  ): Promise<SafeUser | null> {
    try {
      const prisma = getPrisma();
      return await prisma.$transaction(async (tx) => {
        const existing = await tx.user.findUnique({ where: { id: userId } });
        if (!existing) return null;

        await tx.userRole.deleteMany({ where: { userId } });
        await tx.userRole.createMany({
          data: roles.map((role) => ({
            userId,
            role: role as PrismaRoleName,
            grantedBy,
          })),
          skipDuplicates: true,
        });

        const refreshed = await tx.user.findUnique({
          where: { id: userId },
          include: { roles: true, settings: true },
        });
        return refreshed ? mapSafeUser(refreshed) : null;
      });
    } catch (error) {
      wrapDbError(error, 'Failed to update user roles.');
    }
  }

  public async countActiveAdmins(): Promise<number> {
    try {
      const prisma = getPrisma();
      return await prisma.user.count({
        where: {
          isActive: true,
          roles: {
            some: { role: PrismaRoleName.ADMIN },
          },
        },
      });
    } catch (error) {
      wrapDbError(error, 'Failed to count active administrators.');
    }
  }
}

export const prismaAuthStore = new PrismaAuthStore();
