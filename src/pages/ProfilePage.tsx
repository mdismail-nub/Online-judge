import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, Award, BarChart3, CheckCircle2, Edit3, FileCode } from 'lucide-react';
import { ProfileCard } from '../components/domain/ProfileCard';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Input } from '../components/ui/Input';
import { RatingChart } from '../components/ui/RatingChart';
import { useAuth } from '../context/AuthContext';
import { PREVIEW_USER_PROFILE } from '../data/ecosystem';
import { ApiError, apiRequest } from '../services/apiClient';
import type { PublicProfileResponse, UserProfileData } from '../types/domain';

function toProfileCardData(input: {
  username: string;
  fullName: string;
  bio: string | null;
  country: string | null;
  university: string | null;
  rating: number;
  maxRating: number;
}): UserProfileData {
  return {
    username: input.username,
    displayName: input.fullName,
    bio: input.bio ?? 'Competitive programmer on Competitive Coders.',
    country: input.country ?? 'Location not specified',
    organization: input.university ?? undefined,
    currentRating: input.rating,
    maxRating: input.maxRating,
    problemsSolved: null,
    contestsParticipated: null,
    ratingHistory: [],
    topicStats: [],
    achievements: [],
    isPreviewAccount: false,
  };
}

export function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const { user, updateProfile } = useAuth();

  const isOwnProfile = !username || (user !== null && user.username === username);

  const [publicProfile, setPublicProfile] = useState<PublicProfileResponse | null>(null);
  const [loadingPublic, setLoadingPublic] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [country, setCountry] = useState(user?.country ?? '');
  const [university, setUniversity] = useState(user?.university ?? '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? '');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (user && isOwnProfile) {
      setFullName(user.fullName);
      setBio(user.bio ?? '');
      setCountry(user.country ?? '');
      setUniversity(user.university ?? '');
      setAvatarUrl(user.avatarUrl ?? '');
    }
  }, [user, isOwnProfile]);

  useEffect(() => {
    if (isOwnProfile || !username || username === 'guest_preview') {
      setPublicProfile(null);
      setLoadError(null);
      return;
    }

    let cancelled = false;
    setLoadingPublic(true);
    setLoadError(null);
    apiRequest<{ profile: PublicProfileResponse }>(
      `/api/v1/users/${encodeURIComponent(username)}`
    )
      .then((res) => {
        if (!cancelled) setPublicProfile(res.profile);
      })
      .catch((err) => {
        if (!cancelled) {
          setPublicProfile(null);
          setLoadError(
            err instanceof ApiError ? err.message : 'Unable to load public profile.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingPublic(false);
      });

    return () => {
      cancelled = true;
    };
  }, [username, isOwnProfile]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setSaveMessage(null);
    setSaving(true);
    try {
      await updateProfile({
        fullName,
        bio: bio.trim() ? bio.trim() : null,
        country: country.trim() ? country.trim() : null,
        university: university.trim() ? university.trim() : null,
        avatarUrl: avatarUrl.trim() ? avatarUrl.trim() : null,
      });
      setSaveMessage('Profile updated.');
      setEditing(false);
    } catch (err) {
      setSaveError(err instanceof ApiError ? err.message : 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loadingPublic) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-lg border border-slate-200 bg-white p-8">
          <div className="h-6 w-48 animate-pulse rounded bg-slate-200" />
          <div className="mt-3 h-4 w-72 animate-pulse rounded bg-slate-100" />
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <EmptyState
          title="Profile unavailable"
          description={loadError}
          action={
            <Link
              to="/leaderboard"
              className="inline-flex h-10 items-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              View Leaderboard
            </Link>
          }
        />
      </div>
    );
  }

  const profileData: UserProfileData =
    isOwnProfile && user
      ? toProfileCardData(user)
      : publicProfile
      ? toProfileCardData(publicProfile)
      : {
          ...PREVIEW_USER_PROFILE,
          username: username ?? PREVIEW_USER_PROFILE.username,
        };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-4">
        <ProfileCard profile={profileData} />

        {isOwnProfile && user ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-5 py-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span>Assigned roles:</span>
              {user.roles.map((role) => (
                <span
                  key={role}
                  className="rounded border border-slate-200 bg-white px-2 py-0.5 font-mono font-medium text-slate-800"
                >
                  {role}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setSaveMessage(null);
                  setSaveError(null);
                  setEditing((prev) => !prev);
                }}
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{editing ? 'Cancel Edit' : 'Edit Profile'}</span>
              </Button>
              <Link
                to="/settings"
                className="inline-flex h-9 items-center rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                Account Settings
              </Link>
            </div>
          </div>
        ) : null}

        {saveMessage ? (
          <div
            role="status"
            className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            <span>{saveMessage}</span>
          </div>
        ) : null}

        {isOwnProfile && user && editing ? (
          <form
            onSubmit={(e) => void handleSaveProfile(e)}
            className="rounded-lg border border-slate-200 bg-white p-6 space-y-4"
          >
            <h2 className="text-base font-semibold text-slate-900">Edit Profile Details</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Full Name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
              <Input
                label="Country"
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="e.g. Bangladesh"
              />
              <Input
                label="University / Club"
                type="text"
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                placeholder="e.g. Dhaka University CS Club"
              />
              <Input
                label="Avatar URL (optional)"
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://example.com/avatar.png"
              />
            </div>

            <div>
              <label
                htmlFor="profile-bio"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Bio
              </label>
              <textarea
                id="profile-bio"
                rows={3}
                maxLength={500}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share your competitive programming focus or club role..."
                className="w-full rounded-md border border-slate-300 bg-white p-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>

            {saveError ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-900"
              >
                <AlertCircle className="h-4 w-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{saveError}</span>
              </div>
            ) : null}

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditing(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Profile'}
              </Button>
            </div>
          </form>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <section className="lg:col-span-7 space-y-3">
          <h2 className="text-base font-semibold text-slate-900">Rating Progression</h2>
          <RatingChart points={profileData.ratingHistory} />
        </section>

        <section className="lg:col-span-5 space-y-3">
          <h2 className="text-base font-semibold text-slate-900">Topic Breakdown</h2>
          <EmptyState
            title="No topic statistics recorded"
            description="Solved problem counts by algorithm topic will populate once judge verdicts persist in Phase 3."
            icon={<BarChart3 className="h-5 w-5" aria-hidden="true" />}
          />
        </section>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <section className="lg:col-span-7 space-y-3">
          <h2 className="text-base font-semibold text-slate-900">Recent Submissions</h2>
          <EmptyState
            title="No submission history"
            description="Recent verdicts, execution times, and memory usage will appear here after Phase 3 judge integration."
            icon={<FileCode className="h-5 w-5" aria-hidden="true" />}
          />
        </section>

        <section className="lg:col-span-5 space-y-3">
          <h2 className="text-base font-semibold text-slate-900">Achievements</h2>
          <EmptyState
            title="No achievements unlocked"
            description="Contest badges, streaks, and roadmap completion milestones are earned through verified activity."
            icon={<Award className="h-5 w-5" aria-hidden="true" />}
          />
        </section>
      </div>
    </div>
  );
}
