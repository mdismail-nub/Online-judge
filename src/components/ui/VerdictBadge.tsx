import { AlertCircle, CheckCircle2, Clock, Info, XCircle } from 'lucide-react';
import type { Verdict } from '../../types/domain';

interface VerdictBadgeProps {
  verdict: Verdict;
}

const VERDICT_CONFIG: Record<Verdict, { classes: string; icon: typeof Info }> = {
  Accepted: {
    classes: 'text-emerald-800 bg-emerald-50 border-emerald-200',
    icon: CheckCircle2,
  },
  'Wrong Answer': {
    classes: 'text-red-800 bg-red-50 border-red-200',
    icon: XCircle,
  },
  'Time Limit Exceeded': {
    classes: 'text-amber-800 bg-amber-50 border-amber-200',
    icon: Clock,
  },
  'Memory Limit Exceeded': {
    classes: 'text-amber-800 bg-amber-50 border-amber-200',
    icon: AlertCircle,
  },
  'Runtime Error': {
    classes: 'text-red-800 bg-red-50 border-red-200',
    icon: AlertCircle,
  },
  'Compilation Error': {
    classes: 'text-red-800 bg-red-50 border-red-200',
    icon: AlertCircle,
  },
  Pending: {
    classes: 'text-slate-700 bg-slate-100 border-slate-200',
    icon: Clock,
  },
  'Local Preview': {
    classes: 'text-blue-800 bg-blue-50 border-blue-200',
    icon: Info,
  },
};

export function VerdictBadge({ verdict }: VerdictBadgeProps) {
  const { classes, icon: Icon } = VERDICT_CONFIG[verdict];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-medium whitespace-nowrap shrink-0 ${classes}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{verdict}</span>
    </span>
  );
}
