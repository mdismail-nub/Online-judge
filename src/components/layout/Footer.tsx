import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from '../../i18n/I18nContext';
import type { LocaleCode } from '../../i18n/types';

export function Footer() {
  const { locale, setLocale, t } = useTranslation();
  const { isAuthenticated, updateSettings } = useAuth();

  const handleLocaleChange = (nextLocale: LocaleCode) => {
    setLocale(nextLocale);
    if (isAuthenticated) {
      void updateSettings({ preferredLanguage: nextLocale }).catch(() => {
        // Non-blocking fallback to local preference if request fails
      });
    }
  };

  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <p className="text-base font-bold text-slate-900 font-display">{t.brandName}</p>
            <p className="text-sm text-slate-600">{t.tagline}</p>
            <p className="text-xs text-slate-500 leading-relaxed">
              Structured algorithmic training, rated contests, and club management platform.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold text-slate-900">Practice &amp; Compete</h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/problems" className="hover:text-slate-900">
                  Problem Archive
                </Link>
              </li>
              <li>
                <Link to="/contests" className="hover:text-slate-900">
                  Contests
                </Link>
              </li>
              <li>
                <Link to="/leaderboard" className="hover:text-slate-900">
                  Leaderboard
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-slate-900">
                  Student Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold text-slate-900">Learning &amp; Clubs</h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/explore" className="hover:text-slate-900">
                  Explore Platform
                </Link>
              </li>
              <li>
                <Link to="/courses" className="hover:text-slate-900">
                  Courses &amp; Assessments
                </Link>
              </li>
              <li>
                <Link to="/roadmaps" className="hover:text-slate-900">
                  Learning Roadmaps
                </Link>
              </li>
              <li>
                <Link to="/organizations" className="hover:text-slate-900">
                  Organizations
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold text-slate-900">Account &amp; Localization</h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/profile" className="hover:text-slate-900">
                  My Profile
                </Link>
              </li>
              <li>
                <Link to="/settings" className="hover:text-slate-900">
                  Account Settings
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-slate-900">
                  Sign in
                </Link>
              </li>
            </ul>

            <div className="mt-4">
              <label
                htmlFor="footer-locale-select"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                {t.common.languageSwitcherLabel}
              </label>
              <select
                id="footer-locale-select"
                value={locale}
                onChange={(e) => handleLocaleChange(e.target.value as LocaleCode)}
                className="h-9 rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-700 cursor-pointer"
              >
                <option value="en">English (EN)</option>
                <option value="bn">বাংলা (BN Scaffold)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} Competitive Coders. Phase 2 Auth &amp; User Architecture.</p>
          <p>English primary · Bangla localization architecture enabled</p>
        </div>
      </div>
    </footer>
  );
}
