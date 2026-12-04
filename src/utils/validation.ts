export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,24}$/;

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return 'Email address is required.';
  if (!EMAIL_REGEX.test(trimmed)) return 'Enter a valid email address.';
  return null;
}

export function validateUsername(username: string): string | null {
  const trimmed = username.trim();
  if (!trimmed) return 'Handle is required.';
  if (!USERNAME_REGEX.test(trimmed)) {
    return 'Handle must be 3-24 characters using letters, numbers, or underscores.';
  }
  return null;
}

export function validateFullName(fullName: string): string | null {
  const trimmed = fullName.trim();
  if (!trimmed) return 'Full name is required.';
  if (trimmed.length < 2 || trimmed.length > 120) {
    return 'Full name must be between 2 and 120 characters.';
  }
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return 'Password is required.';
  if (password.length < 8) return 'Password must be at least 8 characters.';
  return null;
}

export function validateIdentifier(identifier: string): string | null {
  const trimmed = identifier.trim();
  if (!trimmed) return 'Email address or programmer handle is required.';
  if (trimmed.includes('@')) {
    return validateEmail(trimmed);
  }
  if (!USERNAME_REGEX.test(trimmed)) {
    return 'Enter a valid email address or 3-24 character handle.';
  }
  return null;
}

export function validateLoginForm(email: string, password: string): ValidationResult {
  const errors: Record<string, string> = {};
  const emailError = validateEmail(email);
  const passwordError = validatePassword(password);
  if (emailError) errors.email = emailError;
  if (passwordError) errors.password = passwordError;
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateIdentifierLoginForm(
  identifier: string,
  password: string
): ValidationResult {
  const errors: Record<string, string> = {};
  const idErr = validateIdentifier(identifier);
  if (idErr) errors.identifier = idErr;
  if (!password) {
    errors.password = 'Password is required.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateRegisterForm(input: {
  username: string;
  fullName?: string;
  email: string;
  password: string;
  confirmPassword: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  const userErr = validateUsername(input.username);
  const emailErr = validateEmail(input.email);
  const passErr = validatePassword(input.password);
  if (input.fullName !== undefined) {
    const nameErr = validateFullName(input.fullName);
    if (nameErr) errors.fullName = nameErr;
  }
  if (userErr) errors.username = userErr;
  if (emailErr) errors.email = emailErr;
  if (passErr) errors.password = passErr;
  if (input.password !== input.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function sanitizeInternalRedirect(rawRedirect: string | null | undefined): string {
  if (!rawRedirect) return '/dashboard';
  const trimmed = rawRedirect.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return '/dashboard';
  }
  return trimmed;
}
