import type { Contest, ContestStandingRow, ContestStatus } from '../types/domain';

export function formatDurationMinutes(totalMinutes: number): string {
  if (totalMinutes <= 0) return '0m';
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

export function filterContests(
  contests: readonly Contest[],
  statusFilter: ContestStatus | 'All',
  query: string
): Contest[] {
  const q = query.trim().toLowerCase();
  return contests.filter((contest) => {
    if (statusFilter !== 'All' && contest.status !== statusFilter) {
      return false;
    }
    if (q.length > 0) {
      return (
        contest.title.toLowerCase().includes(q) ||
        contest.division.toLowerCase().includes(q) ||
        contest.slug.toLowerCase().includes(q)
      );
    }
    return true;
  });
}

export function computePenaltyMinutes(
  solveTimeMinutes: number,
  wrongAttempts: number,
  penaltyPerWrongAttempt = 20
): number {
  return Math.max(0, solveTimeMinutes) + Math.max(0, wrongAttempts) * penaltyPerWrongAttempt;
}

export function sortStandingsRows(rows: readonly ContestStandingRow[]): ContestStandingRow[] {
  const sorted = [...rows].sort((a, b) => {
    if (b.solvedCount !== a.solvedCount) {
      return b.solvedCount - a.solvedCount;
    }
    if (a.penaltyMinutes !== b.penaltyMinutes) {
      return a.penaltyMinutes - b.penaltyMinutes;
    }
    return a.handle.localeCompare(b.handle);
  });

  return sorted.map((row, index) => ({
    ...row,
    rank: index + 1,
  }));
}
