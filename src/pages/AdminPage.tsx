import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Building2,
  CheckCircle2,
  Code2,
  Cpu,
  LayoutDashboard,
  Lock,
  Search,
  Settings,
  ShieldCheck,
  Trophy,
  UserCheck,
  Users,
  UserX,
  X,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Pagination } from '../components/ui/Pagination';
import { Select } from '../components/ui/Select';
import { useAuth } from '../context/AuthContext';
import { ARCHIVE_CONTESTS } from '../data/contests';
import { ARCHIVE_PROBLEMS, PROGRAMMING_LANGUAGES } from '../data/problems';
import { ApiError, apiRequest } from '../services/apiClient';
import {
  ROLE_NAMES,
  type AdminUserDetail,
  type AuthUser,
  type PaginationMeta,
  type RoleName,
} from '../types/domain';

type AdminSectionId =
  | 'overview'
  | 'users'
  | 'problems'
  | 'contests'
  | 'organizations'
  | 'submissions'
  | 'languages'
  | 'settings';

interface ApiHealthSnapshot {
  service: string;
  version: string;
  phase: string;
  capabilities: {
    database: boolean;
    databaseConfigured?: boolean;
    authentication: boolean;
    remoteJudge: boolean;
    websocketStream: boolean;
  };
  database?: {
    configured: boolean;
    connected: boolean;
    message: string;
  };
}

interface AdminUsersResponse {
  users: AuthUser[];
  pagination: PaginationMeta;
  counts: {
    total: number;
    active: number;
    inactive: number;
  };
}

export function AdminPage() {
  const { user: currentAdmin, refreshSession } = useAuth();
  const [activeSection, setActiveSection] = useState<AdminSectionId>('users');
  const [health, setHealth] = useState<ApiHealthSnapshot | null>(null);

  // User Management state
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [counts, setCounts] = useState<{ total: number; active: number; inactive: number } | null>(
    null
  );
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    pageSize: 10,
    totalItems: 0,
    totalPages: 1,
  });
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleName | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [page, setPage] = useState(1);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // Selected user detail & role editing
  const [selectedUser, setSelectedUser] = useState<AdminUserDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [editingRoles, setEditingRoles] = useState<RoleName[]>([]);
  const [mutatingUser, setMutatingUser] = useState(false);

  useEffect(() => {
    fetch('/api/v1/health')
      .then((res) => res.json())
      .then((data: ApiHealthSnapshot) => setHealth(data))
      .catch(() => setHealth(null));
  }, []);

  const fetchUsers = useCallback(async () => {
    setLoadingUsers(true);
    setUsersError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: '10',
        role: roleFilter,
        status: statusFilter,
      });
      if (search.trim()) {
        params.set('search', search.trim());
      }
      const data = await apiRequest<AdminUsersResponse>(
        `/api/v1/admin/users?${params.toString()}`
      );
      setUsers(data.users);
      setPagination(data.pagination);
      setCounts(data.counts);
    } catch (err) {
      setUsers([]);
      setUsersError(
        err instanceof ApiError ? err.message : 'Unable to load users from backend.'
      );
    } finally {
      setLoadingUsers(false);
    }
  }, [page, roleFilter, statusFilter, search]);

  useEffect(() => {
    if (activeSection === 'users' || activeSection === 'overview') {
      void fetchUsers();
    }
  }, [activeSection, fetchUsers]);

  const openUserDetail = async (userId: string) => {
    setDetailLoading(true);
    setActionMessage(null);
    setUsersError(null);
    try {
      const data = await apiRequest<{ user: AdminUserDetail }>(
        `/api/v1/admin/users/${encodeURIComponent(userId)}`
      );
      setSelectedUser(data.user);
      setEditingRoles(data.user.roles);
    } catch (err) {
      setUsersError(err instanceof ApiError ? err.message : 'Unable to load user details.');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleToggleStatus = async (target: AuthUser) => {
    setMutatingUser(true);
    setUsersError(null);
    setActionMessage(null);
    try {
      const res = await apiRequest<{ user: AuthUser }>(
        `/api/v1/admin/users/${encodeURIComponent(target.id)}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({ isActive: !target.isActive }),
        }
      );
      setActionMessage(
        `Account @${res.user.username} is now ${res.user.isActive ? 'active' : 'deactivated'}.`
      );
      if (selectedUser && selectedUser.id === res.user.id) {
        setSelectedUser({ ...selectedUser, ...res.user });
      }
      await fetchUsers();
    } catch (err) {
      setUsersError(
        err instanceof ApiError ? err.message : 'Unable to change account status.'
      );
    } finally {
      setMutatingUser(false);
    }
  };

  const handleSaveRoles = async () => {
    if (!selectedUser) return;
    setMutatingUser(true);
    setUsersError(null);
    setActionMessage(null);
    try {
      const res = await apiRequest<{ user: AuthUser }>(
        `/api/v1/admin/users/${encodeURIComponent(selectedUser.id)}/roles`,
        {
          method: 'PUT',
          body: JSON.stringify({ roles: editingRoles }),
        }
      );
      setSelectedUser({ ...selectedUser, ...res.user });
      setEditingRoles(res.user.roles);
      setActionMessage(`Updated roles for @${res.user.username}.`);
      await fetchUsers();
      if (res.user.id === currentAdmin?.id) {
        await refreshSession();
      }
    } catch (err) {
      setUsersError(err instanceof ApiError ? err.message : 'Unable to update user roles.');
    } finally {
      setMutatingUser(false);
    }
  };

  const toggleRoleCheckbox = (role: RoleName) => {
    setEditingRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  const sections: { id: AdminSectionId; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'problems', label: 'Problem Management', icon: Code2 },
    { id: 'contests', label: 'Contest Management', icon: Trophy },
    { id: 'organizations', label: 'Organization Management', icon: Building2 },
    { id: 'submissions', label: 'Submission Monitoring', icon: Activity },
    { id: 'languages', label: 'Language Management', icon: Cpu },
    { id: 'settings', label: 'Platform Settings', icon: Settings },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="border-b border-slate-200 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Console</h1>
          <p className="mt-1 text-sm text-slate-600">
            Role-protected user administration, role assignment, and platform capability checks.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-900 self-start">
          <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          ADMIN Verified (@{currentAdmin?.username})
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <nav
            aria-label="Admin sections"
            className="rounded-lg border border-slate-200 bg-white p-2 space-y-1"
          >
            {sections.map((section) => {
              const Icon = section.icon;
              const isActive = activeSection === section.id;
              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => setActiveSection(section.id)}
                  className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{section.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Panel */}
        <section className="lg:col-span-9 space-y-6 min-w-0">
          {activeSection === 'overview' ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div className="rounded-lg border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Registered Users</p>
                  <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                    {counts ? counts.total : '—'}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Active Accounts</p>
                  <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                    {counts ? counts.active : '—'}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Catalog Problems</p>
                  <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                    {ARCHIVE_PROBLEMS.length}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Contest Definitions</p>
                  <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                    {ARCHIVE_CONTESTS.length}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
                <div className="border-b border-slate-200 bg-slate-50/70 px-5 py-3">
                  <h2 className="text-sm font-semibold text-slate-900">
                    Backend Capability Status (<code className="font-mono">/api/v1/health</code>)
                  </h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 text-xs">
                  <div className="p-4">
                    <p className="text-slate-500">PostgreSQL DB</p>
                    <p className="mt-1 font-semibold text-slate-900">
                      {health?.capabilities.database ? 'Connected' : 'Unconfigured / Offline'}
                    </p>
                  </div>
                  <div className="p-4">
                    <p className="text-slate-500">Auth / RBAC</p>
                    <p className="mt-1 font-semibold text-slate-900">
                      {health?.capabilities.authentication ? 'Active' : 'DB Required'}
                    </p>
                  </div>
                  <div className="p-4">
                    <p className="text-slate-500">Judge0 Workers</p>
                    <p className="mt-1 font-semibold text-slate-900">
                      {health?.capabilities.remoteJudge ? 'Connected' : 'Phase 3'}
                    </p>
                  </div>
                  <div className="p-4">
                    <p className="text-slate-500">WebSockets</p>
                    <p className="mt-1 font-semibold text-slate-900">
                      {health?.capabilities.websocketStream ? 'Connected' : 'Phase 3'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {activeSection === 'users' ? (
            <div className="space-y-4">
              {/* Filter bar */}
              <div className="rounded-lg border border-slate-200 bg-white p-4 flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    aria-label="Search users by name, handle, or email"
                    placeholder="Search by handle, name, or email..."
                    className="h-10 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>

                <Select
                  aria-label="Filter by role"
                  value={roleFilter}
                  onChange={(e) => {
                    setRoleFilter(e.target.value as RoleName | 'ALL');
                    setPage(1);
                  }}
                  options={[
                    { value: 'ALL', label: 'All Roles' },
                    ...ROLE_NAMES.map((r) => ({ value: r, label: r })),
                  ]}
                  className="h-10 text-sm"
                />

                <Select
                  aria-label="Filter by account status"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value as 'all' | 'active' | 'inactive');
                    setPage(1);
                  }}
                  options={[
                    { value: 'all', label: 'All Statuses' },
                    { value: 'active', label: 'Active Only' },
                    { value: 'inactive', label: 'Deactivated Only' },
                  ]}
                  className="h-10 text-sm"
                />
              </div>

              {usersError ? (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-900"
                >
                  <AlertCircle className="h-4 w-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{usersError}</span>
                </div>
              ) : null}

              {actionMessage ? (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900"
                >
                  <CheckCircle2
                    className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{actionMessage}</span>
                </div>
              ) : null}

              {/* Users table */}
              <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
                <div className="border-b border-slate-200 px-5 py-3 flex items-center justify-between bg-slate-50/70">
                  <h2 className="text-sm font-semibold text-slate-900">
                    Registered Users ({pagination.totalItems})
                  </h2>
                  {counts ? (
                    <span className="text-xs text-slate-500 tabular-nums">
                      {counts.active} active · {counts.inactive} deactivated
                    </span>
                  ) : null}
                </div>

                {loadingUsers ? (
                  <div className="p-8 text-center text-sm text-slate-500">
                    Loading user directory...
                  </div>
                ) : users.length === 0 ? (
                  <div className="p-6">
                    <EmptyState
                      title="No matching users"
                      description="No user records match the current search or role filter."
                    />
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                        <tr>
                          <th className="px-4 py-3">User</th>
                          <th className="px-4 py-3">Roles</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {users.map((u) => (
                          <tr key={u.id} className="hover:bg-slate-50/60">
                            <td className="px-4 py-3">
                              <p className="font-medium text-slate-900">{u.fullName}</p>
                              <p className="font-mono text-xs text-slate-500">
                                @{u.username} · {u.email}
                              </p>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap gap-1">
                                {u.roles.map((role) => (
                                  <span
                                    key={role}
                                    className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] text-slate-700"
                                  >
                                    {role}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-medium ${
                                  u.isActive
                                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                    : 'bg-slate-100 text-slate-600 border border-slate-200'
                                }`}
                              >
                                {u.isActive ? 'Active' : 'Deactivated'}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center gap-2">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() => void openUserDetail(u.id)}
                                >
                                  Manage
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant={u.isActive ? 'outline' : 'primary'}
                                  disabled={mutatingUser || u.id === currentAdmin?.id}
                                  onClick={() => void handleToggleStatus(u)}
                                >
                                  {u.isActive ? (
                                    <>
                                      <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>Deactivate</span>
                                    </>
                                  ) : (
                                    <>
                                      <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>Activate</span>
                                    </>
                                  )}
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <Pagination
                currentPage={pagination.page}
                totalPages={pagination.totalPages}
                totalItems={pagination.totalItems}
                onPageChange={setPage}
              />

              {/* Selected user detail & role assignment drawer */}
              {detailLoading ? (
                <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-500">
                  Loading user profile details...
                </div>
              ) : selectedUser ? (
                <div className="rounded-lg border border-blue-200 bg-white p-6 space-y-5">
                  <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        {selectedUser.fullName} (
                        <span className="font-mono">@{selectedUser.username}</span>)
                      </h3>
                      <p className="text-xs text-slate-600 mt-1">
                        {selectedUser.email} · Rating {selectedUser.rating} · Active sessions:{' '}
                        {selectedUser.activeSessionCount}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedUser(null)}
                      aria-label="Close user detail panel"
                      className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div>
                      <p className="text-slate-500">Country</p>
                      <p className="mt-1 font-medium text-slate-900">
                        {selectedUser.country ?? 'Not specified'}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">University / Club</p>
                      <p className="mt-1 font-medium text-slate-900">
                        {selectedUser.university ?? 'Not specified'}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Created (UTC)</p>
                      <p className="mt-1 font-mono text-slate-900">
                        {new Date(selectedUser.createdAt).toISOString().slice(0, 10)}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 border-t border-slate-200 pt-4">
                    <p className="text-sm font-semibold text-slate-900">
                      Role Assignments (RBAC)
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {ROLE_NAMES.map((role) => (
                        <label
                          key={role}
                          className="flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-xs font-mono text-slate-800 cursor-pointer hover:bg-slate-50"
                        >
                          <input
                            type="checkbox"
                            checked={editingRoles.includes(role)}
                            onChange={() => toggleRoleCheckbox(role)}
                            className="h-4 w-4 rounded border-slate-300 text-blue-700"
                          />
                          <span>{role}</span>
                        </label>
                      ))}
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        disabled={mutatingUser || editingRoles.length === 0}
                        onClick={() => void handleSaveRoles()}
                      >
                        {mutatingUser ? 'Saving...' : 'Save Role Assignments'}
                      </Button>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          {activeSection === 'languages' ? (
            <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
              <div className="border-b border-slate-200 px-5 py-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">
                  Judge0 Language Registry (Read-Only Preview)
                </h2>
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  Phase 3 Judge Pipeline
                </span>
              </div>
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Language</th>
                    <th className="px-4 py-3">Monaco Mode</th>
                    <th className="px-4 py-3 text-right">Judge0 ID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {PROGRAMMING_LANGUAGES.map((lang) => (
                    <tr key={lang.id}>
                      <td className="px-4 py-3 font-medium text-slate-900">{lang.label}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {lang.monacoLang}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs text-slate-700 tabular-nums">
                        {lang.judge0Id}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}

          {activeSection !== 'overview' &&
          activeSection !== 'users' &&
          activeSection !== 'languages' ? (
            <EmptyState
              title={`${sections.find((s) => s.id === activeSection)?.label ?? 'Module'} scheduled for Phase 3`}
              description="User management and role-based access control are active in Phase 2. Problem authoring, contest orchestration, and judge queue monitors unlock in Phase 3."
              icon={<Lock className="h-5 w-5" aria-hidden="true" />}
            />
          ) : null}
        </section>
      </div>
    </div>
  );
}
