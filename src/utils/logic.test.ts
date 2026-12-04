import test from 'node:test';
import assert from 'node:assert/strict';
import { filterProblems, sortProblems, paginateItems } from './problemFilter';
import {
  formatDurationMinutes,
  filterContests,
  computePenaltyMinutes,
  sortStandingsRows,
} from './contestLogic';
import { validateLoginForm, validateRegisterForm } from './validation';
import type { Contest, Problem } from '../types/domain';

const SAMPLE_PROBLEMS: Problem[] = [
  {
    code: 'CC-101',
    slug: 'two-sum-indices',
    title: 'Pair Sum Indices',
    difficulty: 'Easy',
    topics: ['Arrays', 'Sorting'],
    statement: 'Find indices.',
    inputDescription: 'Array',
    outputDescription: 'Indices',
    constraints: ['n <= 10^5'],
    timeLimitMs: 1000,
    memoryLimitMb: 256,
    samples: [{ id: '1', input: '2\n1 2', output: '1 2' }],
    acceptanceRate: null,
    solvedStatus: null,
  },
  {
    code: 'CC-204',
    slug: 'shortest-grid-path',
    title: 'Shortest Grid Path',
    difficulty: 'Medium',
    topics: ['Graphs', 'Dynamic Programming'],
    statement: 'Find path.',
    inputDescription: 'Grid',
    outputDescription: 'Cost',
    constraints: ['n <= 500'],
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    samples: [{ id: '1', input: '2 2', output: '3' }],
    acceptanceRate: null,
    solvedStatus: null,
  },
  {
    code: 'CC-309',
    slug: 'modular-exponent-sum',
    title: 'Modular Exponent Sum',
    difficulty: 'Hard',
    topics: ['Number Theory', 'Mathematics'],
    statement: 'Compute sum.',
    inputDescription: 'n k',
    outputDescription: 'mod',
    constraints: ['n <= 10^9'],
    timeLimitMs: 1500,
    memoryLimitMb: 256,
    samples: [{ id: '1', input: '3 2', output: '14' }],
    acceptanceRate: null,
    solvedStatus: null,
  },
];

const SAMPLE_CONTESTS: Contest[] = [
  {
    slug: 'cc-round-1',
    title: 'Competitive Coders Round 1',
    division: 'Div. 2',
    status: 'Upcoming',
    startTimeIso: '2026-12-12T14:00:00Z',
    endTimeIso: '2026-12-12T16:00:00Z',
    durationMinutes: 120,
    isRated: true,
    description: 'Rated contest.',
    rules: ['Standard ICPC penalty'],
    problems: [],
    standings: [],
    isUserRegistered: false,
  },
  {
    slug: 'cc-edu-1',
    title: 'Educational Contest 1',
    division: 'Open',
    status: 'Past',
    startTimeIso: '2026-11-20T14:00:00Z',
    endTimeIso: '2026-11-20T16:30:00Z',
    durationMinutes: 150,
    isRated: false,
    description: 'Educational round.',
    rules: ['Unrated'],
    problems: [],
    standings: [],
    isUserRegistered: false,
  },
];

test('filterProblems filters by query, difficulty, and topic', () => {
  const byQuery = filterProblems(SAMPLE_PROBLEMS, {
    query: 'grid',
    difficulty: 'All',
    topic: 'All',
    status: 'All',
  });
  assert.equal(byQuery.length, 1);
  assert.equal(byQuery[0]?.code, 'CC-204');

  const byDifficulty = filterProblems(SAMPLE_PROBLEMS, {
    query: '',
    difficulty: 'Hard',
    topic: 'All',
    status: 'All',
  });
  assert.equal(byDifficulty.length, 1);
  assert.equal(byDifficulty[0]?.code, 'CC-309');

  const byTopic = filterProblems(SAMPLE_PROBLEMS, {
    query: '',
    difficulty: 'All',
    topic: 'Graphs',
    status: 'All',
  });
  assert.equal(byTopic.length, 1);
  assert.equal(byTopic[0]?.code, 'CC-204');
});

test('sortProblems orders by difficulty ascending and descending', () => {
  const asc = sortProblems(SAMPLE_PROBLEMS, 'difficulty', 'asc');
  assert.deepEqual(
    asc.map((p) => p.difficulty),
    ['Easy', 'Medium', 'Hard']
  );

  const desc = sortProblems(SAMPLE_PROBLEMS, 'difficulty', 'desc');
  assert.deepEqual(
    desc.map((p) => p.difficulty),
    ['Hard', 'Medium', 'Easy']
  );
});

test('paginateItems clamps page boundaries cleanly', () => {
  const p1 = paginateItems(SAMPLE_PROBLEMS, 1, 2);
  assert.equal(p1.totalPages, 2);
  assert.equal(p1.items.length, 2);

  const overflow = paginateItems(SAMPLE_PROBLEMS, 99, 2);
  assert.equal(overflow.currentPage, 2);
  assert.equal(overflow.items.length, 1);
});

test('contestLogic formats durations, filters contests, and sorts standings', () => {
  assert.equal(formatDurationMinutes(120), '2h');
  assert.equal(formatDurationMinutes(150), '2h 30m');
  assert.equal(formatDurationMinutes(45), '45m');

  const upcoming = filterContests(SAMPLE_CONTESTS, 'Upcoming', '');
  assert.equal(upcoming.length, 1);
  assert.equal(upcoming[0]?.slug, 'cc-round-1');

  assert.equal(computePenaltyMinutes(35, 2), 75);

  const sorted = sortStandingsRows([
    { rank: 0, handle: 'b_coder', solvedCount: 2, penaltyMinutes: 90, problems: [] },
    { rank: 0, handle: 'a_coder', solvedCount: 3, penaltyMinutes: 140, problems: [] },
    { rank: 0, handle: 'c_coder', solvedCount: 2, penaltyMinutes: 60, problems: [] },
  ]);
  assert.deepEqual(
    sorted.map((r) => [r.rank, r.handle]),
    [
      [1, 'a_coder'],
      [2, 'c_coder'],
      [3, 'b_coder'],
    ]
  );
});

test('validation enforces strict email, handle, and password rules', () => {
  const invalidLogin = validateLoginForm('not-an-email', 'short');
  assert.equal(invalidLogin.valid, false);
  assert.ok(invalidLogin.errors.email);
  assert.ok(invalidLogin.errors.password);

  const validLogin = validateLoginForm('coder@example.com', 'strongpass123');
  assert.equal(validLogin.valid, true);

  const mismatchReg = validateRegisterForm({
    username: 'a',
    email: 'coder@example.com',
    password: 'password123',
    confirmPassword: 'password999',
  });
  assert.equal(mismatchReg.valid, false);
  assert.ok(mismatchReg.errors.username);
  assert.ok(mismatchReg.errors.confirmPassword);
});
