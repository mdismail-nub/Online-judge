import { Link } from 'react-router-dom';
import { Calendar, Clock, ArrowRight } from 'lucide-react';
import type { Contest } from '../../types/domain';
import { formatDurationMinutes } from '../../utils/contestLogic';

interface ContestCardProps {
  contest: Contest;
}

const STATUS_STYLES = {
  Upcoming: 'text-blue-800 bg-blue-50 border-blue-200',
  Running: 'text-emerald-800 bg-emerald-50 border-emerald-200',
  Past: 'text-slate-700 bg-slate-100 border-slate-200',
} as const;

export function ContestCard({ contest }: ContestCardProps) {
  const formattedDate = new Date(contest.startTimeIso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
  });

  return (
    <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5">
      <div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-slate-500">
            {contest.division} · {contest.isRated ? 'Rated' : 'Unrated'}
          </span>
          <span
            className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium whitespace-nowrap shrink-0 ${STATUS_STYLES[contest.status]}`}
          >
            {contest.status}
          </span>
        </div>

        <h3 className="mt-2.5 text-base font-semibold text-slate-900">
          <Link
            to={`/contests/${contest.slug}`}
            className="hover:text-blue-700 transition-colors"
          >
            {contest.title}
          </Link>
        </h3>

        <p className="mt-2 text-sm text-slate-600 line-clamp-2">
          {contest.description}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-600">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {formattedDate}
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {formatDurationMinutes(contest.durationMinutes)}
          </span>
        </div>

        <Link
          to={`/contests/${contest.slug}`}
          className="inline-flex items-center gap-1 font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
        >
          View contest <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
