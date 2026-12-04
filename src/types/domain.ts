export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type ProblemTopic =
  | 'Implementation'
  | 'Mathematics'
  | 'Arrays'
  | 'Strings'
  | 'Sorting'
  | 'Binary Search'
  | 'Greedy'
  | 'Graphs'
  | 'Trees'
  | 'Dynamic Programming'
  | 'Number Theory';

export const PROBLEM_TOPICS: readonly ProblemTopic[] = [
  'Implementation',
  'Mathematics',
  'Arrays',
  'Strings',
  'Sorting',
  'Binary Search',
  'Greedy',
  'Graphs',
  'Trees',
  'Dynamic Programming',
  'Number Theory',
] as const;

export type SolvedStatus = 'Unattempted' | 'Attempted' | 'Solved';

export type Verdict =
  | 'Accepted'
  | 'Wrong Answer'
  | 'Time Limit Exceeded'
  | 'Memory Limit Exceeded'
  | 'Runtime Error'
  | 'Compilation Error'
  | 'Pending'
  | 'Local Preview';

export type ProgrammingLanguageId = 'cpp17' | 'python3' | 'java17' | 'c11';

export interface LanguageOption {
  id: ProgrammingLanguageId;
  label: string;
  monacoLang: string;
  judge0Id: number;
  extension: string;
  starterCode: string;
}

export interface SampleTestCase {
  id: string;
  input: string;
  output: string;
  explanation?: string;
}

export interface Problem {
  code: string;
  slug: string;
  title: string;
  difficulty: Difficulty;
  topics: ProblemTopic[];
  statement: string;
  inputDescription: string;
  outputDescription: string;
  constraints: string[];
  timeLimitMs: number;
  memoryLimitMb: number;
  samples: SampleTestCase[];
  acceptanceRate: number | null;
  solvedStatus: SolvedStatus | null;
  starterTemplates?: Partial<Record<ProgrammingLanguageId, string>>;
}

export type ContestStatus = 'Upcoming' | 'Running' | 'Past';

export interface ContestProblemRef {
  label: string;
  problemCode: string;
  title: string;
  difficulty: Difficulty;
  points: number;
}

export interface StandingsProblemCell {
  label: string;
  solved: boolean;
  attempts: number;
  solveTimeMinutes?: number;
}

export interface ContestStandingRow {
  rank: number;
  handle: string;
  teamName?: string;
  solvedCount: number;
  penaltyMinutes: number;
  problems: StandingsProblemCell[];
}

export interface Contest {
  slug: string;
  title: string;
  division: string;
  status: ContestStatus;
  startTimeIso: string;
  endTimeIso: string;
  durationMinutes: number;
  isRated: boolean;
  description: string;
  rules: string[];
  problems: ContestProblemRef[];
  standings: ContestStandingRow[];
  isUserRegistered: boolean;
}

export interface CourseItem {
  slug: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  modulesCount: number;
  estimatedHours: number;
  summary: string;
  topics: ProblemTopic[];
}

export interface RoadmapStep {
  order: number;
  title: string;
  focus: string;
  topics: ProblemTopic[];
  recommendedProblems: string[];
}

export interface RoadmapTrack {
  slug: string;
  title: string;
  audience: string;
  description: string;
  steps: RoadmapStep[];
}

export interface OrganizationItem {
  slug: string;
  name: string;
  category: 'University' | 'Programming Club' | 'Training Center';
  country: string;
  description: string;
}

export interface UserProfileData {
  username: string;
  displayName: string;
  bio: string;
  country: string;
  organization?: string;
  currentRating: number | null;
  maxRating: number | null;
  problemsSolved: number | null;
  contestsParticipated: number | null;
  ratingHistory: { label: string; rating: number }[];
  topicStats: { topic: ProblemTopic; count: number }[];
  achievements: { title: string; description: string }[];
  isPreviewAccount: boolean;
}

export type AppRole = 'Guest' | 'Student' | 'Instructor' | 'Organizer' | 'Admin';

export const ROLE_NAMES = [
  'STUDENT',
  'INSTRUCTOR',
  'PROBLEM_SETTER',
  'CONTEST_ORGANIZER',
  'MODERATOR',
  'ADMIN',
] as const;

export type RoleName = (typeof ROLE_NAMES)[number];

export interface UserSettingsData {
  preferredLanguage: 'en' | 'bn';
  editorTheme: 'vs' | 'vs-dark';
  editorFontSize: number;
  preferredProgrammingLanguage: ProgrammingLanguageId;
  emailContestReminders: boolean;
  emailProductUpdates: boolean;
  updatedAt: string;
}

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  bio: string | null;
  country: string | null;
  university: string | null;
  rating: number;
  maxRating: number;
  roles: RoleName[];
  isActive: boolean;
  emailVerifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PublicProfileResponse {
  username: string;
  fullName: string;
  avatarUrl: string | null;
  bio: string | null;
  country: string | null;
  university: string | null;
  rating: number;
  maxRating: number;
  roles: RoleName[];
  createdAt: string;
}

export interface AdminUserDetail extends AuthUser {
  settings: UserSettingsData;
  activeSessionCount: number;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

