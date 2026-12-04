import type { Difficulty } from '../../types/domain';

interface DifficultyBadgeProps {
  difficulty: Difficulty;
}

const STYLES: Record<Difficulty, string> = {
  Easy: 'text-emerald-800 bg-emerald-50 border-emerald-200',
  Medium: 'text-amber-800 bg-amber-50 border-amber-200',
  Hard: 'text-red-800 bg-red-50 border-red-200',
};

export function DifficultyBadge({ difficulty }: DifficultyBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium whitespace-nowrap shrink-0 ${STYLES[difficulty]}`}
    >
      {difficulty}
    </span>
  );
}
