import { Link } from 'react-router-dom';
import { CheckCircle2, CircleDashed, Minus } from 'lucide-react';
import type { Problem } from '../../types/domain';
import { DataTable, type DataTableColumn } from '../ui/DataTable';
import { DifficultyBadge } from '../ui/DifficultyBadge';
import { EmptyState } from '../ui/EmptyState';

interface ProblemTableProps {
  problems: readonly Problem[];
  onResetFilters?: () => void;
}

export function ProblemTable({ problems, onResetFilters }: ProblemTableProps) {
  const columns: DataTableColumn<Problem>[] = [
    {
      key: 'status',
      header: 'Status',
      className: 'w-20',
      render: (problem) => {
        if (problem.solvedStatus === 'Solved') {
          return (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Solved
            </span>
          );
        }
        if (problem.solvedStatus === 'Attempted') {
          return (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700">
              <CircleDashed className="h-4 w-4" aria-hidden="true" />
              Attempted
            </span>
          );
        }
        return (
          <span
            className="inline-flex items-center text-slate-400"
            title="Status tracking connects in Phase 2"
            aria-label="Unattempted"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </span>
        );
      },
    },
    {
      key: 'code',
      header: 'Code',
      className: 'w-28 font-mono text-xs text-slate-600 tabular-nums',
      render: (problem) => problem.code,
    },
    {
      key: 'title',
      header: 'Problem',
      render: (problem) => (
        <div>
          <Link
            to={`/problems/${problem.code}`}
            className="font-medium text-slate-900 hover:text-blue-700 transition-colors"
          >
            {problem.title}
          </Link>
          <p className="mt-0.5 text-xs text-slate-500">
            {problem.topics.join(' · ')}
          </p>
        </div>
      ),
    },
    {
      key: 'difficulty',
      header: 'Difficulty',
      className: 'w-28',
      render: (problem) => <DifficultyBadge difficulty={problem.difficulty} />,
    },
    {
      key: 'acceptance',
      header: 'Acceptance',
      align: 'right',
      className: 'w-32 text-xs text-slate-600',
      render: (problem) =>
        problem.acceptanceRate !== null ? (
          <span>{problem.acceptanceRate.toFixed(1)}%</span>
        ) : (
          <span
            className="text-slate-400"
            title="Live acceptance rate activates in Phase 2"
          >
            —
          </span>
        ),
    },
  ];

  return (
    <DataTable
      caption="Competitive programming problem archive"
      columns={columns}
      rows={problems}
      rowKey={(p) => p.code}
      emptyFallback={
        <EmptyState
          title="No matching problems"
          description="No archive problems match your current search query or filters."
          action={
            onResetFilters ? (
              <button
                type="button"
                onClick={onResetFilters}
                className="text-sm font-medium text-blue-700 hover:underline cursor-pointer"
              >
                Clear all filters
              </button>
            ) : undefined
          }
        />
      }
    />
  );
}
