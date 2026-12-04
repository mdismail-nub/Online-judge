import { useMemo, useState } from 'react';
import { ProblemFiltersBar } from '../components/domain/ProblemFiltersBar';
import { ProblemTable } from '../components/domain/ProblemTable';
import { Pagination } from '../components/ui/Pagination';
import { ARCHIVE_PROBLEMS } from '../data/problems';
import {
  PROBLEM_TOPICS,
  type Difficulty,
  type ProblemTopic,
  type SolvedStatus,
} from '../types/domain';
import {
  filterProblems,
  paginateItems,
  sortProblems,
  type ProblemSortField,
  type SortDirection,
} from '../utils/problemFilter';

const PAGE_SIZE = 8;

export function ProblemsPage() {
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty | 'All'>('All');
  const [topic, setTopic] = useState<ProblemTopic | 'All'>('All');
  const [status, setStatus] = useState<SolvedStatus | 'All'>('All');
  const [sortField, setSortField] = useState<ProblemSortField>('code');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [page, setPage] = useState(1);

  const filteredAndSorted = useMemo(() => {
    const filtered = filterProblems(ARCHIVE_PROBLEMS, {
      query,
      difficulty,
      topic,
      status,
    });
    return sortProblems(filtered, sortField, sortDirection);
  }, [query, difficulty, topic, status, sortField, sortDirection]);

  const paginated = useMemo(
    () => paginateItems(filteredAndSorted, page, PAGE_SIZE),
    [filteredAndSorted, page]
  );

  const handleReset = () => {
    setQuery('');
    setDifficulty('All');
    setTopic('All');
    setStatus('All');
    setSortField('code');
    setSortDirection('asc');
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Problem Archive
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Explore curated competitive programming problems. Acceptance telemetry and solved
            badges connect with the Phase 2 judging pipeline.
          </p>
        </div>
        <p className="text-xs font-medium text-slate-500 tabular-nums">
          Showing {filteredAndSorted.length} of {ARCHIVE_PROBLEMS.length} problems
        </p>
      </div>

      {/* Quick topic filter strip */}
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Topic filters">
        <button
          type="button"
          onClick={() => {
            setTopic('All');
            setPage(1);
          }}
          className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
            topic === 'All'
              ? 'border-blue-700 bg-blue-700 text-white'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          All Topics
        </button>
        {PROBLEM_TOPICS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => {
              setTopic(item);
              setPage(1);
            }}
            className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
              topic === item
                ? 'border-blue-700 bg-blue-700 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <ProblemFiltersBar
        query={query}
        onQueryChange={(val) => {
          setQuery(val);
          setPage(1);
        }}
        difficulty={difficulty}
        onDifficultyChange={(val) => {
          setDifficulty(val);
          setPage(1);
        }}
        topic={topic}
        onTopicChange={(val) => {
          setTopic(val);
          setPage(1);
        }}
        status={status}
        onStatusChange={(val) => {
          setStatus(val);
          setPage(1);
        }}
        sortField={sortField}
        onSortFieldChange={setSortField}
        sortDirection={sortDirection}
        onSortDirectionChange={setSortDirection}
        onReset={handleReset}
      />

      <ProblemTable problems={paginated.items} onResetFilters={handleReset} />

      <Pagination
        currentPage={paginated.currentPage}
        totalPages={paginated.totalPages}
        totalItems={paginated.totalItems}
        onPageChange={setPage}
      />
    </div>
  );
}
