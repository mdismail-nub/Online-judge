import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { Problem } from '../../types/domain';
import { DifficultyBadge } from '../ui/DifficultyBadge';

interface ProblemCardProps {
  problem: Problem;
}

export function ProblemCard({ problem }: ProblemCardProps) {
  return (
    <Link
      to={`/problems/${problem.code}`}
      className="group flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5 transition-colors hover:border-blue-300 hover:bg-slate-50/50"
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
            {problem.code}
          </span>
          <DifficultyBadge difficulty={problem.difficulty} />
        </div>
        <h3 className="mt-2.5 text-base font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
          {problem.title}
        </h3>
        <p className="mt-2 text-xs text-slate-500">
          {problem.topics.join(' · ')}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600">
        <span className="tabular-nums">
          {problem.timeLimitMs} ms · {problem.memoryLimitMb} MB
        </span>
        <span className="inline-flex items-center gap-1 font-medium text-blue-700">
          Solve <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
