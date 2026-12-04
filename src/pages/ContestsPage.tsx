import { useMemo, useState } from 'react';
import { Trophy } from 'lucide-react';
import { ContestCard } from '../components/domain/ContestCard';
import { EmptyState } from '../components/ui/EmptyState';
import { SearchInput } from '../components/ui/SearchInput';
import { ARCHIVE_CONTESTS } from '../data/contests';
import type { ContestStatus } from '../types/domain';
import { filterContests } from '../utils/contestLogic';

export function ContestsPage() {
  const [statusFilter, setStatusFilter] = useState<ContestStatus | 'All'>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(
    () => filterContests(ARCHIVE_CONTESTS, statusFilter, query),
    [statusFilter, query]
  );

  const tabs: readonly (ContestStatus | 'All')[] = ['All', 'Running', 'Upcoming', 'Past'];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Programming Contests
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Browse upcoming, running, and past rounds. Live registration persistence and
          automated judging launch in Phase 2.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Contest status filter"
          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-100 p-1 self-start"
        >
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab}
              onClick={() => setStatusFilter(tab)}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                statusFilter === tab
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="w-full sm:w-72">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search contests..."
            ariaLabel="Search contests"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No contests found"
          description="No contests match your current status filter or search term."
          icon={<Trophy className="h-5 w-5" aria-hidden="true" />}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {filtered.map((contest) => (
            <ContestCard key={contest.slug} contest={contest} />
          ))}
        </div>
      )}
    </div>
  );
}
