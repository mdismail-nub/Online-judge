import type { Difficulty, Problem, ProblemTopic, SolvedStatus } from '../types/domain';

export type ProblemSortField = 'code' | 'title' | 'difficulty' | 'acceptanceRate';
export type SortDirection = 'asc' | 'desc';

export interface ProblemFilterCriteria {
  query: string;
  difficulty: Difficulty | 'All';
  topic: ProblemTopic | 'All';
  status: SolvedStatus | 'All';
}

const DIFFICULTY_RANK: Record<Difficulty, number> = {
  Easy: 1,
  Medium: 2,
  Hard: 3,
};

export function filterProblems(
  problems: readonly Problem[],
  criteria: ProblemFilterCriteria
): Problem[] {
  const normalizedQuery = criteria.query.trim().toLowerCase();

  return problems.filter((problem) => {
    if (normalizedQuery.length > 0) {
      const matchesCode = problem.code.toLowerCase().includes(normalizedQuery);
      const matchesTitle = problem.title.toLowerCase().includes(normalizedQuery);
      const matchesTopic = problem.topics.some((topic) =>
        topic.toLowerCase().includes(normalizedQuery)
      );
      if (!matchesCode && !matchesTitle && !matchesTopic) {
        return false;
      }
    }

    if (criteria.difficulty !== 'All' && problem.difficulty !== criteria.difficulty) {
      return false;
    }

    if (criteria.topic !== 'All' && !problem.topics.includes(criteria.topic)) {
      return false;
    }

    if (criteria.status !== 'All') {
      const effectiveStatus = problem.solvedStatus ?? 'Unattempted';
      if (effectiveStatus !== criteria.status) {
        return false;
      }
    }

    return true;
  });
}

export function sortProblems(
  problems: readonly Problem[],
  field: ProblemSortField,
  direction: SortDirection
): Problem[] {
  const multiplier = direction === 'asc' ? 1 : -1;
  return [...problems].sort((a, b) => {
    switch (field) {
      case 'code':
        return a.code.localeCompare(b.code) * multiplier;
      case 'title':
        return a.title.localeCompare(b.title) * multiplier;
      case 'difficulty':
        return (DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty]) * multiplier;
      case 'acceptanceRate': {
        const rateA = a.acceptanceRate ?? -1;
        const rateB = b.acceptanceRate ?? -1;
        return (rateA - rateB) * multiplier;
      }
    }
  });
}

export interface PaginatedResult<T> {
  items: T[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
}

export function paginateItems<T>(
  items: readonly T[],
  page: number,
  pageSize: number
): PaginatedResult<T> {
  const safePageSize = Math.max(1, pageSize);
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * safePageSize;

  return {
    items: items.slice(start, start + safePageSize),
    totalItems,
    totalPages,
    currentPage,
  };
}
