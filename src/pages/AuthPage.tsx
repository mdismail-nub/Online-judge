import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import { ApiError, apiRequest } from '../services/apiClient';
import {
  sanitizeInternalRedirect,
  validateEmail,
  validateIdentifierLoginForm,
  validatePassword,
  validateRegisterForm,
} from '../utils/validation';

interface AuthPageProps {
  mode: 'login' | 'register' | 'forgot-password' | 'reset-password';
}

export function AuthPage({ mode }: AuthPageProps) {
  const { isAuthenticated, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const redirectTarget = sanitizeInternalRedirect(searchParams.get('redirect'));
  const routeNotice =
    (location.state as { authNotice?: string } | null)?.authNotice ?? null;

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetToken, setResetToken] = useState(() => searchParams.get('token') ?? '');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverSuccess, setServerSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Clear stale messages when switching auth modes
  useEffect(() => {
    setErrors({});
    setServerError(null);
    setServerSuccess(null);
  }, [mode]);

  // If already signed in and landing on login/register, redirect straight to destination
  useEffect(() => {
    if (isAuthenticated && (mode === 'login' || mode === 'register')) {
      navigate(redirectTarget, { replace: true });
    }
  }, [isAuthenticated, mode, navigate, redirectTarget]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setServerSuccess(null);

    if (mode === 'login') {
      const validation = validateIdentifierLoginForm(identifier, password);
      if (!validation.valid) {
        setErrors(validation.errors);
        return;
      }
      setErrors({});
      setSubmitting(true);
      try {
        await login(identifier, password);
        navigate(redirectTarget, { replace: true });
      } catch (err) {
        if (err instanceof ApiError) {
          setServerError(err.message);
          if (err.errors) setErrors(err.errors);
        } else {
          setServerError('Unable to sign in right now. Please try again.');
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'register') {
      const validation = validateRegisterForm({
        username,
        fullName,
        email,
        password,
        confirmPassword,
      });
      if (!validation.valid) {
        setErrors(validation.errors);
        return;
      }
      setErrors({});
      setSubmitting(true);
      try {
        await register({ username, fullName, email, password });
        navigate(redirectTarget, { replace: true });
      } catch (err) {
        if (err instanceof ApiError) {
          setServerError(err.message);
          if (err.errors) setErrors(err.errors);
        } else {
          setServerError('Unable to create account right now. Please try again.');
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'forgot-password') {
      const emailErr = validateEmail(email);
      if (emailErr) {
        setErrors({ email: emailErr });
        return;
      }
      setErrors({});
      setSubmitting(true);
      try {
        const res = await apiRequest<{ message: string }>('/api/v1/auth/forgot-password', {
          method: 'POST',
          body: JSON.stringify({ email }),
        });
        setServerSuccess(res.message);
      } catch (err) {
        setServerError(
          err instanceof ApiError ? err.message : 'Unable to process password reset request.'
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // mode === 'reset-password'
    const nextErrors: Record<string, string> = {};
    if (!resetToken.trim()) nextErrors.token = 'Reset token is required.';
    const passErr = validatePassword(password);
    if (passErr) nextErrors.password = passErr;
    if (password !== confirmPassword) nextErrors.confirmPassword = 'Passwords do not match.';
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/v1/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token: resetToken.trim(), newPassword: password }),
      });
      setServerSuccess(res.message);
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setServerError(
        err instanceof ApiError ? err.message : 'Unable to reset password.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const title =
    mode === 'login'
      ? 'Sign in to Competitive Coders'
      : mode === 'register'
      ? 'Create your account'
      : mode === 'forgot-password'
      ? 'Reset your password'
      : 'Set a new password';

  const subtitle =
    mode === 'login'
      ? 'Use your email address or programmer handle to access your workspace.'
      : mode === 'register'
      ? 'Join Competitive Coders to save settings, customize your workspace, and compete.'
      : mode === 'forgot-password'
      ? 'Enter your account email address to request a password reset token.'
      : 'Provide your password reset token and choose a new password.';

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900">{title}</h1>
          <p className="mt-1.5 text-sm text-slate-600">{subtitle}</p>
        </div>

        {routeNotice && mode === 'login' && !serverError ? (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-md border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900"
          >
            <KeyRound className="h-4 w-4 shrink-0 mt-0.5 text-blue-700" aria-hidden="true" />
            <span>{routeNotice}</span>
          </div>
        ) : null}

        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
          {mode === 'register' ? (
            <>
              <Input
                label="Full Name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Nadia Karim"
                error={errors.fullName}
                autoComplete="name"
              />
              <Input
                label="Programmer Handle"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. algo_learner"
                error={errors.username}
                autoComplete="username"
              />
              <Input
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@university.edu"
                error={errors.email}
                autoComplete="email"
              />
            </>
          ) : null}

          {mode === 'login' ? (
            <Input
              label="Email or Handle"
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="you@university.edu or algo_learner"
              error={errors.identifier}
              autoComplete="username"
            />
          ) : null}

          {mode === 'forgot-password' ? (
            <Input
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@university.edu"
              error={errors.email}
              autoComplete="email"
            />
          ) : null}

          {mode === 'reset-password' ? (
            <Input
              label="Reset Token"
              type="text"
              value={resetToken}
              onChange={(e) => setResetToken(e.target.value)}
              placeholder="Paste your password reset token"
              error={errors.token}
            />
          ) : null}

          {mode === 'login' || mode === 'register' || mode === 'reset-password' ? (
            <Input
              label={mode === 'reset-password' ? 'New Password' : 'Password'}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              error={errors.password}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
          ) : null}

          {mode === 'register' || mode === 'reset-password' ? (
            <Input
              label="Confirm Password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              error={errors.confirmPassword}
              autoComplete="new-password"
            />
          ) : null}

          {mode === 'login' ? (
            <div className="flex justify-end">
              <Link
                to="/forgot-password"
                className="text-xs font-medium text-blue-700 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
          ) : null}

          {serverError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-900"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-700" aria-hidden="true" />
              <span>{serverError}</span>
            </div>
          ) : null}

          {serverSuccess ? (
            <div
              role="status"
              className="flex items-start gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900"
            >
              <CheckCircle2
                className="h-4 w-4 shrink-0 mt-0.5 text-emerald-700"
                aria-hidden="true"
              />
              <span>{serverSuccess}</span>
            </div>
          ) : null}

          <Button type="submit" variant="primary" className="w-full" disabled={submitting}>
            {submitting
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign in'
              : mode === 'register'
              ? 'Create account'
              : mode === 'forgot-password'
              ? 'Request reset'
              : 'Update password'}
          </Button>
        </form>

        <div className="space-y-2 text-center text-xs text-slate-600">
          {mode === 'login' ? (
            <p>
              Need an account?{' '}
              <Link
                to={
                  searchParams.get('redirect')
                    ? `/register?redirect=${encodeURIComponent(redirectTarget)}`
                    : '/register'
                }
                className="font-medium text-blue-700 hover:underline"
              >
                Register
              </Link>
            </p>
          ) : mode === 'register' ? (
            <p>
              Already registered?{' '}
              <Link
                to={
                  searchParams.get('redirect')
                    ? `/login?redirect=${encodeURIComponent(redirectTarget)}`
                    : '/login'
                }
                className="font-medium text-blue-700 hover:underline"
              >
                Sign in
              </Link>
            </p>
          ) : (
            <p>
              Remembered your password?{' '}
              <Link to="/login" className="font-medium text-blue-700 hover:underline">
                Return to Sign in
              </Link>
              {mode === 'forgot-password' ? (
                <>
                  {' · '}
                  <Link to="/reset-password" className="font-medium text-blue-700 hover:underline">
                    Have a reset token?
                  </Link>
                </>
              ) : null}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
