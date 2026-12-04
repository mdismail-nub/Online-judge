import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { RoleName } from '../../types/domain';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRoles?: RoleName[];
}

export function ProtectedRoute({ children, requiredRoles }: ProtectedRouteProps) {
  const { isLoading, isAuthenticated, hasRole, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-lg border border-slate-200 bg-white p-8 space-y-4">
          <div className="h-5 w-48 animate-pulse rounded bg-slate-200" />
          <div className="h-4 w-80 animate-pulse rounded bg-slate-100" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="h-24 animate-pulse rounded bg-slate-100" />
            <div className="h-24 animate-pulse rounded bg-slate-100" />
            <div className="h-24 animate-pulse rounded bg-slate-100" />
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    const redirectTarget = `${location.pathname}${location.search}`;
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(redirectTarget)}`}
        replace
        state={{ authNotice: 'Sign in to access this page.' }}
      />
    );
  }

  if (requiredRoles && requiredRoles.length > 0 && !hasRole(...requiredRoles)) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-lg border border-red-200 bg-white p-8 space-y-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-6 w-6 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h1 className="text-lg font-bold text-slate-900">Access Restricted</h1>
              <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                Your account (<span className="font-mono">@{user?.username}</span>) does not hold
                the required permission role ({requiredRoles.join(', ')}) for this section. All
                restricted operations are enforced by backend role-based access control.
              </p>
            </div>
          </div>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/dashboard"
              className="inline-flex h-10 items-center rounded-md bg-blue-700 px-4 text-sm font-medium text-white hover:bg-blue-800"
            >
              Return to Dashboard
            </Link>
            <Link
              to="/problems"
              className="inline-flex h-10 items-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Browse Problems
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
