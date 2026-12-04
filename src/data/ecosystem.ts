import type { CourseItem, OrganizationItem, RoadmapTrack, UserProfileData } from '../types/domain';

export const COURSES_CATALOG: readonly CourseItem[] = [
  {
    slug: 'dsa-foundations',
    title: 'Data Structures & Complexity Foundations',
    level: 'Beginner',
    modulesCount: 8,
    estimatedHours: 24,
    summary:
      'Asymptotic analysis, arrays, prefix sums, two pointers, stacks, queues, and hash-based lookups with structured practice sets.',
    topics: ['Implementation', 'Arrays', 'Strings', 'Sorting'],
  },
  {
    slug: 'graph-algorithms-mastery',
    title: 'Graph Theory & Shortest Path Systems',
    level: 'Intermediate',
    modulesCount: 10,
    estimatedHours: 32,
    summary:
      'BFS, DFS, topological ordering, strongly connected components, Dijkstra, Bellman-Ford, and minimum spanning trees.',
    topics: ['Graphs', 'Trees', 'Greedy'],
  },
  {
    slug: 'dp-and-number-theory',
    title: 'Dynamic Programming & Modular Arithmetic',
    level: 'Advanced',
    modulesCount: 12,
    estimatedHours: 40,
    summary:
      'State design, knapsack variants, LIS optimization, tree DP, sieves, modular inverses, and combinatorics for rated contests.',
    topics: ['Dynamic Programming', 'Number Theory', 'Mathematics', 'Binary Search'],
  },
];

export const ROADMAP_TRACKS: readonly RoadmapTrack[] = [
  {
    slug: 'newcomer-to-div2',
    title: 'Competitive Programming Track: Newcomer to Div. 2',
    audience: 'First-year CS students and algorithm beginners',
    description:
      'Step-by-step progression from basic I/O and complexity analysis to solving A, B, and C problems reliably in 2-hour rated rounds.',
    steps: [
      {
        order: 1,
        title: 'Complexity & Linear Scans',
        focus: 'Understand O(n) vs O(n^2), fast I/O, and prefix sum arrays.',
        topics: ['Implementation', 'Arrays'],
        recommendedProblems: ['CC-101', 'CC-104'],
      },
      {
        order: 2,
        title: 'Sorting, Stacks & String Parsing',
        focus: 'Master custom comparators, bracket matching, and greedy interval scheduling.',
        topics: ['Strings', 'Sorting', 'Greedy'],
        recommendedProblems: ['CC-102', 'CC-201'],
      },
      {
        order: 3,
        title: 'Binary Search on Answer & Modular Math',
        focus: 'Monotonic predicates and binary exponentiation under modulo.',
        topics: ['Binary Search', 'Mathematics', 'Number Theory'],
        recommendedProblems: ['CC-103', 'CC-202'],
      },
    ],
  },
  {
    slug: 'icpc-regional-prep',
    title: 'ICPC Regional & Contest Specialist Track',
    audience: 'University team members and Div. 1 / Div. 2 contenders',
    description:
      'Targeted preparation in graph modeling, binary lifting on trees, and dynamic programming optimizations.',
    steps: [
      {
        order: 1,
        title: 'Shortest Paths & Graph Modeling',
        focus: 'Transform constraints into directed weighted graphs and state graphs.',
        topics: ['Graphs'],
        recommendedProblems: ['CC-203', 'CC-303'],
      },
      {
        order: 2,
        title: 'Trees & Dynamic Programming',
        focus: 'Tree diameter proofs, binary lifting, LIS, and 2D pattern DP.',
        topics: ['Trees', 'Dynamic Programming'],
        recommendedProblems: ['CC-204', 'CC-205', 'CC-301', 'CC-302'],
      },
    ],
  },
];

export const ORGANIZATIONS_CATALOG: readonly OrganizationItem[] = [
  {
    slug: 'university-programming-clubs',
    name: 'University Programming Clubs',
    category: 'Programming Club',
    country: 'Global / Multi-Campus',
    description:
      'Dedicated tenant workspaces for campus clubs to run weekly selection contests, track cohort attendance, and organize training sheets.',
  },
  {
    slug: 'academic-cs-departments',
    name: 'Computer Science Departments',
    category: 'University',
    country: 'Global Academic Network',
    description:
      'Instructor-led assignment grading, lab quizzes, and automated test-case verification structured for undergraduate algorithms courses.',
  },
  {
    slug: 'regional-olympiad-camps',
    name: 'National & Regional Training Camps',
    category: 'Training Center',
    country: 'International',
    description:
      'Long-duration mock contests, multi-file problem statements, and curated problem archives for olympiad preparation.',
  },
];

// Honest empty-state profile structure for Phase 1
export const PREVIEW_USER_PROFILE: UserProfileData = {
  username: 'guest_preview',
  displayName: 'Guest Preview Profile',
  bio: 'Profile telemetry, submission history, and contest ratings will populate after Phase 2 authentication and PostgreSQL persistence are enabled.',
  country: 'Not configured',
  organization: 'No organization linked',
  currentRating: null,
  maxRating: null,
  problemsSolved: null,
  contestsParticipated: null,
  ratingHistory: [],
  topicStats: [],
  achievements: [],
  isPreviewAccount: true,
};
