import {
  ALL_ROLES,
  type EditorTheme,
  type PreferredLanguage,
  type PreferredProgrammingLanguage,
  type RoleName,
} from '../../types/auth.ts';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,24}$/;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

export function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateRegistrationPayload(body: unknown): {
  valid: boolean;
  errors: Record<string, string>;
  data?: { username: string; fullName: string; email: string; password: string };
} {
  const input = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const errors: Record<string, string> = {};

  const username = typeof input.username === 'string' ? input.username.trim() : '';
  const fullName = typeof input.fullName === 'string' ? input.fullName.trim() : '';
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const password = typeof input.password === 'string' ? input.password : '';

  if (!username) {
    errors.username = 'Programmer handle is required.';
  } else if (!USERNAME_REGEX.test(username)) {
    errors.username = 'Handle must be 3-24 characters using letters, numbers, or underscores.';
  }

  if (!fullName) {
    errors.fullName = 'Full name is required.';
  } else if (fullName.length < 2 || fullName.length > 120) {
    errors.fullName = 'Full name must be between 2 and 120 characters.';
  }

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (email.length > 255 || !EMAIL_REGEX.test(email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 8) {
    errors.password = 'Password must be at least 8 characters.';
  } else if (password.length > 128) {
    errors.password = 'Password must not exceed 128 characters.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    data: { username, fullName, email, password },
  };
}

export function validateLoginPayload(body: unknown): {
  valid: boolean;
  errors: Record<string, string>;
  data?: { identifier: string; password: string };
} {
  const input = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const errors: Record<string, string> = {};

  const rawIdentifier =
    typeof input.identifier === 'string'
      ? input.identifier
      : typeof input.email === 'string'
      ? input.email
      : typeof input.username === 'string'
      ? input.username
      : '';

  const identifier = rawIdentifier.trim();
  const password = typeof input.password === 'string' ? input.password : '';

  if (!identifier) {
    errors.identifier = 'Email address or programmer handle is required.';
  } else if (identifier.length > 255) {
    errors.identifier = 'Identifier is too long.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length > 128) {
    errors.password = 'Password is too long.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, errors: {}, data: { identifier, password } };
}

export function validateChangePasswordPayload(body: unknown): {
  valid: boolean;
  errors: Record<string, string>;
  data?: { currentPassword: string; newPassword: string };
} {
  const input = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const errors: Record<string, string> = {};

  const currentPassword =
    typeof input.currentPassword === 'string' ? input.currentPassword : '';
  const newPassword = typeof input.newPassword === 'string' ? input.newPassword : '';

  if (!currentPassword) {
    errors.currentPassword = 'Current password is required.';
  }
  if (!newPassword) {
    errors.newPassword = 'New password is required.';
  } else if (newPassword.length < 8) {
    errors.newPassword = 'New password must be at least 8 characters.';
  } else if (newPassword.length > 128) {
    errors.newPassword = 'New password must not exceed 128 characters.';
  } else if (currentPassword && newPassword === currentPassword) {
    errors.newPassword = 'New password must differ from your current password.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, errors: {}, data: { currentPassword, newPassword } };
}

export function validateProfileUpdatePayload(body: unknown): {
  valid: boolean;
  errors: Record<string, string>;
  data?: {
    fullName?: string;
    bio?: string | null;
    country?: string | null;
    university?: string | null;
    avatarUrl?: string | null;
  };
} {
  const input = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const errors: Record<string, string> = {};
  const data: {
    fullName?: string;
    bio?: string | null;
    country?: string | null;
    university?: string | null;
    avatarUrl?: string | null;
  } = {};

  if (input.fullName !== undefined) {
    if (typeof input.fullName !== 'string' || input.fullName.trim().length < 2) {
      errors.fullName = 'Full name must be at least 2 characters.';
    } else if (input.fullName.trim().length > 120) {
      errors.fullName = 'Full name must not exceed 120 characters.';
    } else {
      data.fullName = input.fullName.trim();
    }
  }

  if (input.bio !== undefined) {
    if (input.bio === null || input.bio === '') {
      data.bio = null;
    } else if (typeof input.bio !== 'string' || input.bio.length > 500) {
      errors.bio = 'Bio must be a string up to 500 characters.';
    } else {
      data.bio = input.bio.trim();
    }
  }

  if (input.country !== undefined) {
    if (input.country === null || input.country === '') {
      data.country = null;
    } else if (typeof input.country !== 'string' || input.country.trim().length > 80) {
      errors.country = 'Country must not exceed 80 characters.';
    } else {
      data.country = input.country.trim();
    }
  }

  if (input.university !== undefined) {
    if (input.university === null || input.university === '') {
      data.university = null;
    } else if (typeof input.university !== 'string' || input.university.trim().length > 160) {
      errors.university = 'University/organization must not exceed 160 characters.';
    } else {
      data.university = input.university.trim();
    }
  }

  if (input.avatarUrl !== undefined) {
    if (input.avatarUrl === null || input.avatarUrl === '') {
      data.avatarUrl = null;
    } else if (
      typeof input.avatarUrl !== 'string' ||
      input.avatarUrl.length > 512 ||
      !isSafeHttpUrl(input.avatarUrl.trim())
    ) {
      errors.avatarUrl = 'Avatar URL must be a valid http:// or https:// URL.';
    } else {
      data.avatarUrl = input.avatarUrl.trim();
    }
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, errors: {}, data };
}

export function validateSettingsUpdatePayload(body: unknown): {
  valid: boolean;
  errors: Record<string, string>;
  data?: {
    preferredLanguage?: PreferredLanguage;
    editorTheme?: EditorTheme;
    editorFontSize?: number;
    preferredProgrammingLanguage?: PreferredProgrammingLanguage;
    emailContestReminders?: boolean;
    emailProductUpdates?: boolean;
  };
} {
  const input = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const errors: Record<string, string> = {};
  const data: {
    preferredLanguage?: PreferredLanguage;
    editorTheme?: EditorTheme;
    editorFontSize?: number;
    preferredProgrammingLanguage?: PreferredProgrammingLanguage;
    emailContestReminders?: boolean;
    emailProductUpdates?: boolean;
  } = {};

  if (input.preferredLanguage !== undefined) {
    if (input.preferredLanguage !== 'en' && input.preferredLanguage !== 'bn') {
      errors.preferredLanguage = 'Preferred language must be "en" or "bn".';
    } else {
      data.preferredLanguage = input.preferredLanguage;
    }
  }

  if (input.editorTheme !== undefined) {
    if (input.editorTheme !== 'vs' && input.editorTheme !== 'vs-dark') {
      errors.editorTheme = 'Editor theme must be "vs" or "vs-dark".';
    } else {
      data.editorTheme = input.editorTheme;
    }
  }

  if (input.editorFontSize !== undefined) {
    const size = Number(input.editorFontSize);
    if (!Number.isInteger(size) || size < 10 || size > 28) {
      errors.editorFontSize = 'Editor font size must be an integer between 10 and 28.';
    } else {
      data.editorFontSize = size;
    }
  }

  if (input.preferredProgrammingLanguage !== undefined) {
    const allowed = ['cpp17', 'python3', 'java17', 'c11'];
    if (
      typeof input.preferredProgrammingLanguage !== 'string' ||
      !allowed.includes(input.preferredProgrammingLanguage)
    ) {
      errors.preferredProgrammingLanguage = 'Unsupported default programming language.';
    } else {
      data.preferredProgrammingLanguage =
        input.preferredProgrammingLanguage as PreferredProgrammingLanguage;
    }
  }

  if (input.emailContestReminders !== undefined) {
    if (typeof input.emailContestReminders !== 'boolean') {
      errors.emailContestReminders = 'Must be a boolean.';
    } else {
      data.emailContestReminders = input.emailContestReminders;
    }
  }

  if (input.emailProductUpdates !== undefined) {
    if (typeof input.emailProductUpdates !== 'boolean') {
      errors.emailProductUpdates = 'Must be a boolean.';
    } else {
      data.emailProductUpdates = input.emailProductUpdates;
    }
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, errors: {}, data };
}

export function validateRolesArray(roles: unknown): {
  valid: boolean;
  error?: string;
  roles?: RoleName[];
} {
  if (!Array.isArray(roles) || roles.length === 0) {
    return { valid: false, error: 'At least one role must be assigned.' };
  }

  const validSet = new Set<string>(ALL_ROLES);
  const uniqueRoles = new Set<RoleName>();
  for (const item of roles) {
    if (typeof item !== 'string' || !validSet.has(item)) {
      return { valid: false, error: `Invalid role: ${String(item)}` };
    }
    uniqueRoles.add(item as RoleName);
  }

  return { valid: true, roles: Array.from(uniqueRoles) };
}
