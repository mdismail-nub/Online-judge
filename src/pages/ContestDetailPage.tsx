import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle2, Clock, Trophy } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { DataTable, type DataTableColumn } from '../components/ui/DataTable';
import { DifficultyBadge } from '../components/ui/DifficultyBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { ARCHIVE_CONTESTS } from '../data/contests';
import type { ContestProblemRef, ContestStandingRow } from '../types/domain';
import { formatDurationMinutes } from '../utils/contestLogic';

export function ContestDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [activeTab, setActiveTab] = useState<'overview' | 'standings'>('overview');
  const [registeredLocal, setRegisteredLocal] = useState(false);

  const contest = ARCHIVE_CONTESTS.find((c) => c.slug === slug);

  if (!contest) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          title="Contest not found"
          description={`No contest matching "${slug ?? ''}" exists in the Phase 1 catalog.`}
          action={
            <Link
              to="/contests"
              className="inline-flex h-10 items-center rounded-md bg-blue-700 px-4 text-sm font-medium text-white hover:bg-blue-800"
            >
              Back to Contests
            </Link>
          }
        />
      </div>
    );
  }

  const startFormatted = new Date(contest.startTimeIso).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const endFormatted = new Date(contest.endTimeIso).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const problemColumns: DataTableColumn<ContestProblemRef>[] = [
    {
      key: 'label',
      header: 'Index',
      className: 'w-16 font-mono font-semibold text-slate-700',
      render: (row) => row.label,
    },
    {
      key: 'title',
      header: 'Problem',
      render: (row) => (
        <Link
          to={`/problems/${row.problemCode}`}
          className="font-medium text-slate-900 hover:text-blue-700"
        >
          {row.problemCode} · {row.title}
        </Link>
      ),
    },
    {
      key: 'difficulty',
      header: 'Difficulty',
      className: 'w-28',
      render: (row) => <DifficultyBadge difficulty={row.difficulty} />,
    },
    {
      key: 'points',
      header: 'Points',
      align: 'right',
      className: 'w-24 font-mono text-xs text-slate-700',
      render: (row) => row.points,
    },
  ];

  const standingsColumns: DataTableColumn<ContestStandingRow>[] = [
    {
      key: 'rank',
      header: 'Rank',
      className: 'w-16 font-mono font-semibold',
      render: (row) => row.rank,
    },
    {
      key: 'handle',
      header: 'Participant / Team',
      render: (row) => row.teamName ?? row.handle,
    },
    {
      key: 'solved',
      header: 'Solved',
      align: 'right',
      render: (row) => row.solvedCount,
    },
    {
      key: 'penalty',
      header: 'Penalty',
      align: 'right',
      render: (row) => row.penaltyMinutes,
    },
    ...contest.problems.map((p) => ({
      key: `prob-${p.label}`,
      header: p.label,
      align: 'right' as const,
      render: (row: ContestStandingRow) => {
        const cell = row.problems.find((c) => c.label === p.label);
        if (!cell) return '—';
        return cell.solved ? `+ (${cell.solveTimeMinutes ?? 0}m)` : `-${cell.attempts}`;
      },
    })),
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <Link
        to="/contests"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>All Contests</span>
      </Link>

      {/* Contest Header */}
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
              <span>{contest.division}</span>
              <span aria-hidden="true">·</span>
              <span>{contest.isRated ? 'Rated Round' : 'Unrated Round'}</span>
              <span aria-hidden="true">·</span>
              <span className="text-blue-700">{contest.status}</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {contest.title}
            </h1>

            <p className="max-w-3xl text-sm text-slate-600 leading-relaxed">
              {contest.description}
            </p>

            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-slate-600 tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-slate-400" aria-hidden="true" />
                Start: {startFormatted}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-slate-400" aria-hidden="true" />
                End: {endFormatted}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-slate-400" aria-hidden="true" />
                Duration: {formatDurationMinutes(contest.durationMinutes)}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
            {contest.status === 'Past' ? (
              <span className="rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600">
                Contest Ended — Upsolving Open
              </span>
            ) : (
              <Button
                variant={registeredLocal ? 'outline' : 'primary'}
                onClick={() => setRegisteredLocal((prev) => !prev)}
              >
                {registeredLocal ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    <span>Registered (Local Preview)</span>
                  </>
                ) : (
                  <span>Register for Contest</span>
                )}
              </Button>
            )}
            <p className="text-xs text-slate-500">
              Persistent registration requires Phase 2 authentication.
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Contest sections"
        className="flex items-center gap-2 border-b border-slate-200"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'overview'}
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
            activeTab === 'overview'
              ? 'border-blue-700 text-blue-700'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          Overview &amp; Problems
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'standings'}
          onClick={() => setActiveTab('standings')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
            activeTab === 'standings'
              ? 'border-blue-700 text-blue-700'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          Standings
        </button>
      </div>

      {activeTab === 'overview' ? (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">Contest Problem Set</h2>
            <DataTable
              caption="Contest problem list"
              columns={problemColumns}
              rows={contest.problems}
              rowKey={(row) => row.problemCode}
            />
          </div>

          <aside className="lg:col-span-4 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">Rules &amp; Scoring</h2>
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <ul className="list-disc pl-4 space-y-2.5 text-sm text-slate-700">
                {contest.rules.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Official Standings</h2>
            <span className="text-xs text-slate-500">
              WebSocket live updates connect in Phase 2
            </span>
          </div>

          <DataTable
            caption="Contest standings"
            columns={standingsColumns}
            rows={contest.standings}
            rowKey={(row) => row.handle}
            emptyFallback={
              <EmptyState
                title="No standings available yet"
                description="Standings remain empty in Phase 1 rather than displaying fabricated scores. Real-time scoreboard computation will populate once contest judging is active in Phase 2."
                icon={<Trophy className="h-5 w-5" aria-hidden="true" />}
              />
            }
          />
        </div>
      )}
    </div>
  );
}
