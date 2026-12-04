import { MapPin, Building2, User } from 'lucide-react';
import type { UserProfileData } from '../../types/domain';

interface ProfileCardProps {
  profile: UserProfileData;
}

export function ProfileCard({ profile }: ProfileCardProps) {
  const initials = profile.displayName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6">
      <div className="flex flex-col sm:flex-row sm:items-start gap-5">
        <div
          aria-hidden="true"
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-lg font-bold text-slate-700 font-display"
        >
          {initials || <User className="h-7 w-7 text-slate-500" />}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-bold text-slate-900">{profile.displayName}</h1>
            <span className="font-mono text-sm text-slate-500">@{profile.username}</span>
            {profile.isPreviewAccount ? (
              <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-600">
                Phase 1 Preview
              </span>
            ) : null}
          </div>

          <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-2xl">
            {profile.bio}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              {profile.country}
            </span>
            {profile.organization ? (
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {profile.organization}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-slate-200 pt-5">
        <div>
          <p className="text-xs text-slate-500">Current rating</p>
          <p className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">
            {profile.currentRating ?? 'Unrated'}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Maximum rating</p>
          <p className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">
            {profile.maxRating ?? 'Unrated'}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Problems solved</p>
          <p className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">
            {profile.problemsSolved ?? '—'}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Contests</p>
          <p className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">
            {profile.contestsParticipated ?? '—'}
          </p>
        </div>
      </div>
    </div>
  );
}
