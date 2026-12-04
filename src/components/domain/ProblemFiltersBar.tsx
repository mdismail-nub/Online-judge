import { RotateCcw } from 'lucide-react';
import {
  PROBLEM_TOPICS,
  type Difficulty,
  type ProblemTopic,
  type SolvedStatus,
} from '../../types/domain';
import type { ProblemSortField, SortDirection } from '../../utils/problemFilter';
import { Button } from '../ui/Button';
import { SearchInput } from '../ui/SearchInput';
import { Select } from '../ui/Select';

interface ProblemFiltersBarProps {
  query: string;
  onQueryChange: (val: string) => void;
  difficulty: Difficulty | 'All';
  onDifficultyChange: (val: Difficulty | 'All') => void;
  topic: ProblemTopic | 'All';
  onTopicChange: (val: ProblemTopic | 'All') => void;
  status: SolvedStatus | 'All';
  onStatusChange: (val: SolvedStatus | 'All') => void;
  sortField: ProblemSortField;
  onSortFieldChange: (val: ProblemSortField) => void;
  sortDirection: SortDirection;
  onSortDirectionChange: (val: SortDirection) => void;
  onReset: () => void;
}

export function ProblemFiltersBar({
  query,
  onQueryChange,
  difficulty,
  onDifficultyChange,
  topic,
  onTopicChange,
  status,
  onStatusChange,
  sortField,
  onSortFieldChange,
  sortDirection,
  onSortDirectionChange,
  onReset,
}: ProblemFiltersBarProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
      <div className="flex flex-col lg:flex-row gap-3">
        <div className="flex-1 min-w-0">
          <SearchInput
            value={query}
            onChange={onQueryChange}
            placeholder="Search by code, title, or topic..."
            ariaLabel="Search problems"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Select
            aria-label="Filter by difficulty"
            value={difficulty}
            onChange={(e) => onDifficultyChange(e.target.value as Difficulty | 'All')}
            options={[
              { value: 'All', label: 'All difficulties' },
              { value: 'Easy', label: 'Easy' },
              { value: 'Medium', label: 'Medium' },
              { value: 'Hard', label: 'Hard' },
            ]}
          />

          <Select
            aria-label="Filter by topic"
            value={topic}
            onChange={(e) => onTopicChange(e.target.value as ProblemTopic | 'All')}
            options={[
              { value: 'All', label: 'All topics' },
              ...PROBLEM_TOPICS.map((t) => ({ value: t, label: t })),
            ]}
          />

          <Select
            aria-label="Filter by status"
            value={status}
            onChange={(e) => onStatusChange(e.target.value as SolvedStatus | 'All')}
            options={[
              { value: 'All', label: 'All statuses' },
              { value: 'Unattempted', label: 'Unattempted' },
              { value: 'Attempted', label: 'Attempted' },
              { value: 'Solved', label: 'Solved' },
            ]}
          />

          <Select
            aria-label="Sort problems by"
            value={`${sortField}:${sortDirection}`}
            onChange={(e) => {
              const [f, d] = e.target.value.split(':') as [ProblemSortField, SortDirection];
              onSortFieldChange(f);
              onSortDirectionChange(d);
            }}
            options={[
              { value: 'code:asc', label: 'Code (A-Z)' },
              { value: 'code:desc', label: 'Code (Z-A)' },
              { value: 'title:asc', label: 'Title (A-Z)' },
              { value: 'difficulty:asc', label: 'Difficulty (Easiest)' },
              { value: 'difficulty:desc', label: 'Difficulty (Hardest)' },
            ]}
          />

          <Button variant="outline" size="md" onClick={onReset}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
