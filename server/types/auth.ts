export const ALL_ROLES = [
  'STUDENT',
  'INSTRUCTOR',
  'PROBLEM_SETTER',
  'CONTEST_ORGANIZER',
  'MODERATOR',
  'ADMIN',
] as const;

export type RoleName = (typeof ALL_ROLES)[number];

export type PreferredLanguage = 'en' | 'bn';
export type EditorTheme = 'vs' | 'vs-dark';
export type PreferredProgrammingLanguage = 'cpp17' | 'python3' | 'java17' | 'c11';

export interface SafeUserSettings {
  preferredLanguage: PreferredLanguage;
  editorTheme: EditorTheme;
  editorFontSize: number;
  preferredProgrammingLanguage: PreferredProgrammingLanguage;
  emailContestReminders: boolean;
  emailProductUpdates: boolean;
  updatedAt: string;
}

export interface SafeUser {
  id: string;
  username: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  bio: string | null;
  country: string | null;
  university: string | null;
  rating: number;
  maxRating: number;
  roles: RoleName[];
  isActive: boolean;
  emailVerifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PublicUserProfile {
  username: string;
  fullName: string;
  avatarUrl: string | null;
  bio: string | null;
  country: string | null;
  university: string | null;
  rating: number;
  maxRating: number;
  roles: RoleName[];
  createdAt: string;
}

export interface SessionRecord {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  createdAt: Date;
  lastSeenAt: Date;
  revokedAt: Date | null;
  userAgent: string | null;
  ipAddress: string | null;
}

export interface AdminUserDetail extends SafeUser {
  settings: SafeUserSettings;
  activeSessionCount: number;
}

export interface AdminUsersQuery {
  search?: string;
  role?: RoleName | 'ALL';
  status?: 'all' | 'active' | 'inactive';
  page: number;
  pageSize: number;
}

export interface AdminUsersResult {
  users: SafeUser[];
  totalItems: number;
  activeCount: number;
  inactiveCount: number;
}

export interface UserWithCredentials {
  user: SafeUser;
  passwordHash: string;
  settings: SafeUserSettings;
}

export interface AuthStore {
  findUserByEmailOrUsername(identifier: string): Promise<UserWithCredentials | null>;
  findUserById(userId: string): Promise<{ user: SafeUser; settings: SafeUserSettings; passwordHash: string } | null>;
  findPublicProfileByUsername(username: string): Promise<PublicUserProfile | null>;
  createUser(input: {
    username: string;
    email: string;
    fullName: string;
    passwordHash: string;
  }): Promise<{ user: SafeUser; settings: SafeUserSettings }>;
  createSession(input: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
    userAgent: string | null;
    ipAddress: string | null;
  }): Promise<SessionRecord>;
  findActiveSessionByTokenHash(tokenHash: string): Promise<{
    session: SessionRecord;
    user: SafeUser;
    settings: SafeUserSettings;
  } | null>;
  touchSession(sessionId: string): Promise<void>;
  revokeSessionById(sessionId: string): Promise<void>;
  revokeSessionByTokenHash(tokenHash: string): Promise<void>;
  revokeAllUserSessions(userId: string, exceptSessionId?: string): Promise<void>;
  updatePasswordHash(userId: string, newPasswordHash: string): Promise<void>;
  createPasswordResetToken(input: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<void>;
  consumePasswordResetToken(tokenHash: string, newPasswordHash: string): Promise<{ userId: string } | null>;
  updateProfile(
    userId: string,
    input: {
      fullName?: string;
      bio?: string | null;
      country?: string | null;
      university?: string | null;
      avatarUrl?: string | null;
    }
  ): Promise<SafeUser>;
  updateSettings(
    userId: string,
    input: Partial<Omit<SafeUserSettings, 'updatedAt'>>
  ): Promise<SafeUserSettings>;
  listUsersForAdmin(query: AdminUsersQuery): Promise<AdminUsersResult>;
  getAdminUserDetail(userId: string): Promise<AdminUserDetail | null>;
  setUserActiveStatus(userId: string, isActive: boolean): Promise<SafeUser | null>;
  replaceUserRoles(userId: string, roles: RoleName[], grantedBy: string): Promise<SafeUser | null>;
  countActiveAdmins(): Promise<number>;
}
