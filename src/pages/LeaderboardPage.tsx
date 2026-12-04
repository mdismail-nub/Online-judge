import { Award } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/ui/EmptyState';

export function LeaderboardPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Global Ratings &amp; Leaderboard
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Official programmer rankings based on rated contest participation and Elo-style rating
          adjustments.
        </p>
      </div>

      <EmptyState
        title="No official ratings published yet"
        description="Competitive Coders does not fabricate user rankings. Global leaderboard standings will populate automatically after rated contests and PostgreSQL persistence launch in Phase 2."
        icon={<Award className="h-5 w-5" aria-hidden="true" />}
        action={
          <Link
            to="/contests"
            className="inline-flex h-10 items-center rounded-md bg-blue-700 px-4 text-sm font-medium text-white hover:bg-blue-800"
          >
            View contest schedule
          </Link>
        }
      />
    </div>
  );
}
