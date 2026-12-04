import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Code2,
  Compass,
  FileCode,
  Settings,
  Shield,
  Trophy,
  User,
} from 'lucide-react';
import { ContestCard } from '../components/domain/ContestCard';
import { DifficultyBadge } from '../components/ui/DifficultyBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { RatingChart } from '../components/ui/RatingChart';
import { useAuth } from '../context/AuthContext';
import { ARCHIVE_CONTESTS } from '../data/contests';
import { ARCHIVE_PROBLEMS } from '../data/problems';

export function DashboardPage() {
  const { user, settings, hasRole } = useAuth();
  const recommendedProblems = ARCHIVE_PROBLEMS.slice(0, 4);
  const upcomingContests = ARCHIVE_CONTESTS.filter(
    (c) => c.status === 'Upcoming' || c.status === 'Running'
  );

  const summaryMetrics = [
    { label: 'Problems Solved', value: '—', note: 'Activates with Phase 3 online judge' },
    { label: 'Total Submissions', value: '—', note: 'Remote judging scheduled for Phase 3' },
    { label: 'Acceptance Rate', value: '—', note: 'Calculated from verified verdicts' },
    {
      label: 'Current Rating',
      value: user ? String(user.rating) : 'Unrated',
      note: user ? `Max rating: ${user.maxRating}` : 'Updated after rated contests',
    },
  ];

  const quickNav = [
    { label: 'Problem Archive', to: '/problems', icon: Code2 },
    { label: 'Contests', to: '/contests', icon: Trophy },
    { label: 'Courses', to: '/courses', icon: BookOpen },
    { label: 'Roadmaps', to: '/roadmaps', icon: Compass },
    { label: 'My Profile', to: '/profile', icon: User },
    { label: 'Account Settings', to: '/settings', icon: Settings },
    ...(hasRole('ADMIN') ? [{ label: 'Admin Console', to: '/admin', icon: Shield }] : []),
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Welcome, {user?.fullName ?? 'Programmer'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Signed in as <span className="font-mono text-slate-800">@{user?.username}</span>
            {user?.university ? ` · ${user.university}` : ''}
            {settings ? ` · Preferred editor: ${settings.preferredProgrammingLanguage}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/problems"
            className="inline-flex h-10 items-center gap-2 rounded-md bg-blue-700 px-4 text-sm font-medium text-white hover:bg-blue-800 whitespace-nowrap"
          >
            <span>Solve a Problem</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/settings"
            className="inline-flex h-10 items-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            Settings
          </Link>
        </div>
      </div>

      {/* Quick navigation strip */}
      <nav aria-label="Quick dashboard links" className="flex flex-wrap gap-2">
        {quickNav.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-white hover:text-blue-700 transition-colors"
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Metrics strip */}
      <section aria-label="Performance metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryMetrics.map((metric) => (
          <div
            key={metric.label}
            className="rounded-lg border border-slate-200 bg-white p-5"
          >
            <p className="text-xs font-medium text-slate-500">{metric.label}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums font-display">
              {metric.value}
            </p>
            <p className="mt-1 text-xs text-slate-500">{metric.note}</p>
          </div>
        ))}
      </section>

      {/* Main grid: Rating history + Recent submissions */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <section className="lg:col-span-7 space-y-3">
          <h2 className="text-base font-semibold text-slate-900">Rating History</h2>
          <RatingChart points={[]} />
        </section>

        <section className="lg:col-span-5 space-y-3">
          <h2 className="text-base font-semibold text-slate-900">Recent Submissions</h2>
          <EmptyState
            title="No recorded submissions"
            description="Your judge verdicts, runtimes, and memory metrics will appear here once Phase 3 judging is live."
            icon={<FileCode className="h-5 w-5" aria-hidden="true" />}
            action={
              <Link
                to="/problems/CC-101"
                className="text-xs font-medium text-blue-700 hover:underline"
              >
                Open sample workspace
              </Link>
            }
          />
        </section>
      </div>

      {/* Upcoming contests + Learning progress */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Upcoming &amp; Active Contests</h2>
            <Link to="/contests" className="text-xs font-medium text-blue-700 hover:underline">
              View all contests
            </Link>
          </div>
          <div className="space-y-4">
            {upcomingContests.map((contest) => (
              <ContestCard key={contest.slug} contest={contest} />
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Learning Progress</h2>
            <Link to="/roadmaps" className="text-xs font-medium text-blue-700 hover:underline">
              Explore roadmaps
            </Link>
          </div>
          <EmptyState
            title="No active course enrollment"
            description="Enroll in a structured course or follow a roadmap milestone to track completion progress here."
            icon={<BookOpen className="h-5 w-5" aria-hidden="true" />}
            action={
              <Link
                to="/courses"
                className="inline-flex h-9 items-center rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Browse courses
              </Link>
            }
          />
        </section>
      </div>

      {/* Recommended problems */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Recommended Practice Problems</h2>
          <Link to="/problems" className="text-xs font-medium text-blue-700 hover:underline">
            Full archive
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {recommendedProblems.map((problem) => (
            <Link
              key={problem.code}
              to={`/problems/${problem.code}`}
              className="rounded-lg border border-slate-200 bg-white p-4 hover:border-blue-300 transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-slate-500">{problem.code}</span>
                <DifficultyBadge difficulty={problem.difficulty} />
              </div>
              <p className="mt-2 text-sm font-semibold text-slate-900">{problem.title}</p>
              <p className="mt-1 text-xs text-slate-500">{problem.topics.join(' · ')}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
