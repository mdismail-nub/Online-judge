import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Lock, Sliders } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { useAuth } from '../context/AuthContext';
import { PROGRAMMING_LANGUAGES } from '../data/problems';
import { ApiError } from '../services/apiClient';
import type { ProgrammingLanguageId } from '../types/domain';
import { validatePassword } from '../utils/validation';

export function SettingsPage() {
  const { user, settings, updateSettings, changePassword } = useAuth();

  const [preferredLanguage, setPreferredLanguage] = useState<'en' | 'bn'>(
    settings?.preferredLanguage ?? 'en'
  );
  const [editorTheme, setEditorTheme] = useState<'vs' | 'vs-dark'>(
    settings?.editorTheme ?? 'vs'
  );
  const [editorFontSize, setEditorFontSize] = useState<number>(
    settings?.editorFontSize ?? 14
  );
  const [preferredProgrammingLanguage, setPreferredProgrammingLanguage] =
    useState<ProgrammingLanguageId>(settings?.preferredProgrammingLanguage ?? 'cpp17');
  const [emailContestReminders, setEmailContestReminders] = useState<boolean>(
    settings?.emailContestReminders ?? true
  );
  const [emailProductUpdates, setEmailProductUpdates] = useState<boolean>(
    settings?.emailProductUpdates ?? false
  );

  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState<string | null>(null);
  const [settingsErr, setSettingsErr] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [pwErrors, setPwErrors] = useState<Record<string, string>>({});
  const [savingPassword, setSavingPassword] = useState(false);
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwErr, setPwErr] = useState<string | null>(null);

  useEffect(() => {
    if (!settings) return;
    setPreferredLanguage(settings.preferredLanguage);
    setEditorTheme(settings.editorTheme);
    setEditorFontSize(settings.editorFontSize);
    setPreferredProgrammingLanguage(settings.preferredProgrammingLanguage);
    setEmailContestReminders(settings.emailContestReminders);
    setEmailProductUpdates(settings.emailProductUpdates);
  }, [settings]);

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSettingsMsg(null);
    setSettingsErr(null);
    setSavingSettings(true);
    try {
      await updateSettings({
        preferredLanguage,
        editorTheme,
        editorFontSize,
        preferredProgrammingLanguage,
        emailContestReminders,
        emailProductUpdates,
      });
      setSettingsMsg('Preferences saved to your account.');
    } catch (err) {
      setSettingsErr(
        err instanceof ApiError ? err.message : 'Unable to save user settings.'
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    setPwErr(null);

    const nextErrors: Record<string, string> = {};
    if (!currentPassword) nextErrors.currentPassword = 'Current password is required.';
    const passErr = validatePassword(newPassword);
    if (passErr) nextErrors.newPassword = passErr;
    if (newPassword !== confirmNewPassword) {
      nextErrors.confirmNewPassword = 'New passwords do not match.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setPwErrors(nextErrors);
      return;
    }

    setPwErrors({});
    setSavingPassword(true);
    try {
      const message = await changePassword(currentPassword, newPassword);
      setPwMsg(message);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      setPwErr(err instanceof ApiError ? err.message : 'Unable to update password.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Account Settings</h1>
          <p className="mt-1 text-sm text-slate-600">
            Configure persistent workspace preferences, localization, notifications, and password
            security for <span className="font-mono">@{user?.username}</span>.
          </p>
        </div>
        <Link
          to="/profile"
          className="inline-flex h-10 items-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
        >
          View Profile
        </Link>
      </div>

      {/* Preferences Card */}
      <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Sliders className="h-4 w-4 text-blue-700" aria-hidden="true" />
          <h2 className="text-base font-semibold text-slate-900">
            Workspace &amp; Localization Preferences
          </h2>
        </div>

        <form onSubmit={(e) => void handleSaveSettings(e)} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="settings-language"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Preferred Interface Language
              </label>
              <Select
                id="settings-language"
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value as 'en' | 'bn')}
                options={[
                  { value: 'en', label: 'English (EN)' },
                  { value: 'bn', label: 'বাংলা (BN)' },
                ]}
                className="w-full"
              />
            </div>

            <div>
              <label
                htmlFor="settings-prog-lang"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Preferred Programming Language
              </label>
              <Select
                id="settings-prog-lang"
                value={preferredProgrammingLanguage}
                onChange={(e) =>
                  setPreferredProgrammingLanguage(e.target.value as ProgrammingLanguageId)
                }
                options={PROGRAMMING_LANGUAGES.map((l) => ({
                  value: l.id,
                  label: l.label,
                }))}
                className="w-full"
              />
            </div>

            <div>
              <label
                htmlFor="settings-editor-theme"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Code Editor Theme
              </label>
              <Select
                id="settings-editor-theme"
                value={editorTheme}
                onChange={(e) => setEditorTheme(e.target.value as 'vs' | 'vs-dark')}
                options={[
                  { value: 'vs', label: 'Light (vs)' },
                  { value: 'vs-dark', label: 'Dark (vs-dark)' },
                ]}
                className="w-full"
              />
            </div>

            <div>
              <label
                htmlFor="settings-font-size"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Editor Font Size
              </label>
              <Select
                id="settings-font-size"
                value={String(editorFontSize)}
                onChange={(e) => setEditorFontSize(Number(e.target.value))}
                options={[
                  { value: '12', label: '12 px' },
                  { value: '13', label: '13 px' },
                  { value: '14', label: '14 px' },
                  { value: '16', label: '16 px' },
                  { value: '18', label: '18 px' },
                ]}
                className="w-full"
              />
            </div>
          </div>

          <fieldset className="space-y-3 border-t border-slate-100 pt-4">
            <legend className="text-sm font-medium text-slate-900">
              Email Notification Preferences
            </legend>
            <label className="flex items-start gap-3 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={emailContestReminders}
                onChange={(e) => setEmailContestReminders(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700"
              />
              <span>
                <span className="font-medium text-slate-900">Contest reminders</span>
                <span className="block text-xs text-slate-500">
                  Receive notifications prior to upcoming rated contests you register for.
                </span>
              </span>
            </label>
            <label className="flex items-start gap-3 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={emailProductUpdates}
                onChange={(e) => setEmailProductUpdates(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700"
              />
              <span>
                <span className="font-medium text-slate-900">Platform &amp; curriculum updates</span>
                <span className="block text-xs text-slate-500">
                  Occasional announcements about new problem sets and learning tracks.
                </span>
              </span>
            </label>
          </fieldset>

          {settingsErr ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-900"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-700" aria-hidden="true" />
              <span>{settingsErr}</span>
            </div>
          ) : null}

          {settingsMsg ? (
            <div
              role="status"
              className="flex items-start gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900"
            >
              <CheckCircle2
                className="h-4 w-4 shrink-0 mt-0.5 text-emerald-700"
                aria-hidden="true"
              />
              <span>{settingsMsg}</span>
            </div>
          ) : null}

          <div className="flex justify-end">
            <Button type="submit" variant="primary" disabled={savingSettings}>
              {savingSettings ? 'Saving...' : 'Save Preferences'}
            </Button>
          </div>
        </form>
      </section>

      {/* Security / Change Password Card */}
      <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Lock className="h-4 w-4 text-blue-700" aria-hidden="true" />
          <h2 className="text-base font-semibold text-slate-900">Change Password</h2>
        </div>

        <form onSubmit={(e) => void handleChangePassword(e)} noValidate className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            error={pwErrors.currentPassword}
            autoComplete="current-password"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="New Password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              error={pwErrors.newPassword}
              autoComplete="new-password"
            />
            <Input
              label="Confirm New Password"
              type="password"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              error={pwErrors.confirmNewPassword}
              autoComplete="new-password"
            />
          </div>

          {pwErr ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-900"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-700" aria-hidden="true" />
              <span>{pwErr}</span>
            </div>
          ) : null}

          {pwMsg ? (
            <div
              role="status"
              className="flex items-start gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900"
            >
              <CheckCircle2
                className="h-4 w-4 shrink-0 mt-0.5 text-emerald-700"
                aria-hidden="true"
              />
              <span>{pwMsg}</span>
            </div>
          ) : null}

          <div className="flex justify-end">
            <Button type="submit" variant="outline" disabled={savingPassword}>
              {savingPassword ? 'Updating...' : 'Update Password'}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
