import type { Contest } from '../types/domain';

// Structural contest catalog for Phase 1 UI verification.
// Standings and participant counts remain empty until live judging and registration persist in Phase 2.
export const ARCHIVE_CONTESTS: readonly Contest[] = [
  {
    slug: 'cc-weekly-round-01',
    title: 'Competitive Coders Foundation Round #1',
    division: 'Div. 2 + Open',
    status: 'Upcoming',
    startTimeIso: '2026-12-18T14:00:00Z',
    endTimeIso: '2026-12-18T16:00:00Z',
    durationMinutes: 120,
    isRated: true,
    description:
      'An open algorithmic contest designed for university teams and individual competitors. Covers greedy reasoning, binary search, graphs, and dynamic programming.',
    rules: [
      'Standard ICPC-style scoring with a 20-minute penalty per wrong submission on solved problems.',
      'Supported languages: C++17, Python 3, Java 17, and C11.',
      'Code sharing, external AI generation during live rounds, and multi-account participation are prohibited.',
      'Official rating adjustments are queued after plagiarism checks conclude in Phase 2.',
    ],
    problems: [
      { label: 'A', problemCode: 'CC-101', title: 'Pair Sum Indices', difficulty: 'Easy', points: 500 },
      { label: 'B', problemCode: 'CC-102', title: 'Balanced Bracket Audit', difficulty: 'Easy', points: 750 },
      { label: 'C', problemCode: 'CC-201', title: 'Minimum Lecture Halls', difficulty: 'Medium', points: 1250 },
      { label: 'D', problemCode: 'CC-203', title: 'Shortest Weighted Corridor', difficulty: 'Medium', points: 1750 },
      { label: 'E', problemCode: 'CC-301', title: 'K-th Tree Ancestor Queries', difficulty: 'Hard', points: 2500 },
    ],
    standings: [],
    isUserRegistered: false,
  },
  {
    slug: 'cc-university-sprint-02',
    title: 'Inter-University Algorithm Sprint',
    division: 'Academic Open',
    status: 'Running',
    startTimeIso: '2026-12-04T09:00:00Z',
    endTimeIso: '2026-12-04T12:00:00Z',
    durationMinutes: 180,
    isRated: false,
    description:
      'Unrated practice sprint focused on graph traversal, shortest paths, and number theory fundamentals for campus programming clubs.',
    rules: [
      'Unrated round open to all registered club and individual participants.',
      'Remote submissions and live scoreboard updates activate once Phase 2 BullMQ judging workers are deployed.',
    ],
    problems: [
      { label: 'A', problemCode: 'CC-103', title: 'Modular Power Remainder', difficulty: 'Easy', points: 500 },
      { label: 'B', problemCode: 'CC-202', title: 'Minimize Maximum Daily Load', difficulty: 'Medium', points: 1000 },
      { label: 'C', problemCode: 'CC-205', title: 'Network Tree Diameter', difficulty: 'Medium', points: 1500 },
      { label: 'D', problemCode: 'CC-303', title: 'Graph Cycle Elimination', difficulty: 'Hard', points: 2250 },
    ],
    standings: [],
    isUserRegistered: false,
  },
  {
    slug: 'cc-edu-graphs-dp-00',
    title: 'Educational Round: Graphs & DP Foundations',
    division: 'Educational',
    status: 'Past',
    startTimeIso: '2026-11-22T14:00:00Z',
    endTimeIso: '2026-11-22T16:30:00Z',
    durationMinutes: 150,
    isRated: false,
    description:
      'Archive educational contest exploring dynamic programming state transitions, subsequence optimization, and tree diameter algorithms.',
    rules: [
      'Educational unrated format; post-contest upsolving is open in the Problem Archive.',
      'Historical standings remain empty in Phase 1 until database persistence is connected.',
    ],
    problems: [
      { label: 'A', problemCode: 'CC-104', title: 'Subarray Equilibrium Point', difficulty: 'Easy', points: 500 },
      { label: 'B', problemCode: 'CC-204', title: 'Strictly Increasing Chain', difficulty: 'Medium', points: 1200 },
      { label: 'C', problemCode: 'CC-206', title: 'Distinct Prime Factor Count', difficulty: 'Medium', points: 1500 },
      { label: 'D', problemCode: 'CC-302', title: 'Compressed Pattern Matching', difficulty: 'Hard', points: 2200 },
    ],
    standings: [],
    isUserRegistered: false,
  },
];
