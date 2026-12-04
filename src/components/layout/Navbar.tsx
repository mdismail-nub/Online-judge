import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, Search, User, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from '../../i18n/I18nContext';
import { Dropdown, type DropdownItem } from '../ui/Dropdown';

interface NavbarProps {
  onOpenSearch: () => void;
}

export function Navbar({ onOpenSearch }: NavbarProps) {
  const { t } = useTranslation();
  const { user, isAuthenticated, isLoading, hasRole, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement | null>(null);

  const navItems = [
    { to: '/explore', label: t.nav.explore },
    { to: '/problems', label: t.nav.problems },
    { to: '/contests', label: t.nav.contests },
    { to: '/courses', label: t.nav.courses },
    { to: '/roadmaps', label: t.nav.roadmaps },
    { to: '/organizations', label: t.nav.organizations },
    { to: '/leaderboard', label: t.nav.leaderboard },
  ];

  useEffect(() => {
    if (!notifOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [notifOpen]);

  const handleSignOut = async () => {
    setMobileOpen(false);
    await logout();
    navigate('/', { replace: true });
  };

  const accountItems: DropdownItem[] = isAuthenticated
    ? [
        {
          id: 'dashboard',
          label: t.nav.dashboard,
          onSelect: () => navigate('/dashboard'),
        },
        {
          id: 'profile',
          label: 'My Profile',
          onSelect: () => navigate('/profile'),
        },
        {
          id: 'settings',
          label: 'Account Settings',
          onSelect: () => navigate('/settings'),
        },
        ...(hasRole('ADMIN')
          ? [
              {
                id: 'admin',
                label: `${t.nav.admin} Console`,
                onSelect: () => navigate('/admin'),
              },
            ]
          : []),
        {
          id: 'logout',
          label: 'Sign out',
          danger: true,
          onSelect: () => {
            void handleSignOut();
          },
        },
      ]
    : [
        {
          id: 'dashboard',
          label: t.nav.dashboard,
          onSelect: () => navigate('/dashboard'),
        },
        {
          id: 'preview-profile',
          label: 'Profile Preview',
          onSelect: () => navigate('/profile/guest_preview'),
        },
      ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 font-display"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="text-blue-700 shrink-0"
          >
            <rect width="24" height="24" rx="5" fill="currentColor" />
            <path
              d="M9.5 8L6 12L9.5 16M14.5 8L18 12L14.5 16"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>{t.brandName}</span>
        </Link>

        {/* Desktop navigation links */}
        <nav
          aria-label="Main navigation"
          className="hidden xl:flex items-center gap-5 text-sm font-medium text-slate-600"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'border-blue-700 text-blue-700'
                    : 'border-transparent hover:text-slate-900 hover:border-slate-300'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right utility & account actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search platform"
            className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
          </button>

          {/* Notifications popover */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="Notifications"
              aria-expanded={notifOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
            </button>
            {notifOpen ? (
              <div
                role="region"
                aria-label="Notifications panel"
                className="absolute right-0 mt-2 w-72 rounded-lg border border-slate-200 bg-white p-4 shadow-md z-50"
              >
                <p className="text-xs font-semibold text-slate-900">Notifications</p>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  Real-time contest announcements and submission notifications connect via
                  WebSocket in Phase 3.
                </p>
              </div>
            ) : null}
          </div>

          {/* Desktop account / guest links */}
          <div className="hidden md:flex items-center gap-2">
            {isLoading ? (
              <div className="h-10 w-28 animate-pulse rounded-md bg-slate-100" />
            ) : isAuthenticated && user ? (
              <Dropdown
                triggerLabel={`@${user.username}`}
                triggerIcon={<User className="h-4 w-4 text-blue-700" aria-hidden="true" />}
                items={accountItems}
              />
            ) : (
              <>
                <Dropdown
                  triggerLabel="Workspace"
                  triggerIcon={<User className="h-4 w-4 text-slate-500" aria-hidden="true" />}
                  items={accountItems}
                />
                <Link
                  to="/login"
                  className="inline-flex h-10 items-center rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  {t.nav.signIn}
                </Link>
                <Link
                  to="/register"
                  className="inline-flex h-10 items-center rounded-md bg-blue-700 px-3.5 text-sm font-medium text-white hover:bg-blue-800 whitespace-nowrap shrink-0"
                >
                  {t.nav.register}
                </Link>
              </>
            )}
          </div>

          {/* Mobile / tablet menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 xl:hidden cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen ? (
        <div className="border-t border-slate-200 bg-white px-4 py-4 xl:hidden">
          <nav aria-label="Mobile navigation" className="grid grid-cols-1 sm:grid-cols-2 gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center rounded-md px-3 text-sm font-medium ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/dashboard"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center rounded-md px-3 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              {t.nav.dashboard}
            </NavLink>
            {isAuthenticated ? (
              <>
                <NavLink
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center rounded-md px-3 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  My Profile
                </NavLink>
                <NavLink
                  to="/settings"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center rounded-md px-3 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Account Settings
                </NavLink>
                {hasRole('ADMIN') ? (
                  <NavLink
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center rounded-md px-3 text-sm font-medium text-slate-700 hover:bg-slate-100"
                  >
                    Admin Console
                  </NavLink>
                ) : null}
              </>
            ) : null}
          </nav>

          <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200 pt-4 md:hidden">
            {isAuthenticated && user ? (
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-red-200 bg-red-50 px-4 text-sm font-medium text-red-700 cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign out (@{user.username})</span>
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] flex-1 items-center justify-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700"
                >
                  {t.nav.signIn}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] flex-1 items-center justify-center rounded-md bg-blue-700 px-4 text-sm font-medium text-white"
                >
                  {t.nav.register}
                </Link>
              </>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
