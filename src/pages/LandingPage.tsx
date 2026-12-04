import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Code2,
  Cpu,
  Map,
  Trophy,
  Users,
} from 'lucide-react';
import { ContestCard } from '../components/domain/ContestCard';
import { ProblemCard } from '../components/domain/ProblemCard';
import { ARCHIVE_CONTESTS } from '../data/contests';
import { ARCHIVE_PROBLEMS } from '../data/problems';
import { useTranslation } from '../i18n/I18nContext';

export function LandingPage() {
  const { t } = useTranslation();

  const featuredProblems = ARCHIVE_PROBLEMS.slice(0, 3);
  const activeContests = ARCHIVE_CONTESTS.filter(
    (c) => c.status === 'Upcoming' || c.status === 'Running'
  );

  const platformStats = [
    {
      label: 'Registered Programmers',
      value: '—',
      note: 'Auth & database connect in Phase 2',
    },
    {
      label: 'Archive Problems',
      value: String(ARCHIVE_PROBLEMS.length),
      note: 'Phase 1 curated problem catalog',
    },
    {
      label: 'Contests Scheduled',
      value: String(ARCHIVE_CONTESTS.length),
      note: 'Upcoming, running & archive structure',
    },
    {
      label: 'Organizations',
      value: '—',
      note: 'University & club onboarding in Phase 2',
    },
  ];

  const coreFeatures = [
    {
      number: '01',
      title: 'Online Judge',
      description:
        'Isolated code execution architecture built around a Judge0-compatible interface and BullMQ task queues.',
      icon: Cpu,
      to: '/problems/CC-101',
    },
    {
      number: '02',
      title: 'Problem Archive',
      description:
        'Structured algorithmic problems across 11 core categories with difficulty filters, tags, and multi-language templates.',
      icon: Code2,
      to: '/problems',
    },
    {
      number: '03',
      title: 'Programming Contests',
      description:
        'Timed ICPC-style and rated rounds with rulebooks, registration state, problem sets, and live-ready standings.',
      icon: Trophy,
      to: '/contests',
    },
    {
      number: '04',
      title: 'Learning Roadmaps',
      description:
        'Guided progression tracks taking newcomers from asymptotic complexity to Div. 2 and ICPC regional problem solving.',
      icon: Map,
      to: '/roadmaps',
    },
    {
      number: '05',
      title: 'Courses and Assessments',
      description:
        'Curriculum-aligned modules, structured quizzes, and instructor-reviewed coding assignments.',
      icon: BookOpen,
      to: '/courses',
    },
    {
      number: '06',
      title: 'Organizations',
      description:
        'Dedicated workspaces for universities, campus programming clubs, and regional training camps.',
      icon: Building2,
      to: '/organizations',
    },
  ];

  const workflowSteps = [
    {
      step: '01',
      title: 'Select a problem or track',
      detail:
        'Filter the problem archive by difficulty or topic, or follow a structured learning roadmap.',
    },
    {
      step: '02',
      title: 'Write code in the workspace',
      detail:
        'Draft solutions in C++17, Python 3, Java 17, or C11 inside the split-pane Monaco editor with local draft saving.',
    },
    {
      step: '03',
      title: 'Compete in scheduled rounds',
      detail:
        'Join university sprints or open division contests with clear penalty rules and unified standings.',
    },
    {
      step: '04',
      title: 'Measure long-term growth',
      detail:
        'Review rating history, topic coverage, and club progress from a unified student dashboard.',
    },
  ];

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="border-b border-slate-200 bg-slate-50/60">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-sm font-semibold text-blue-700">
                {t.brandName} · {t.tagline}
              </p>
              <h1
                className="mt-3 font-bold tracking-[-0.015em] text-slate-900"
                style={{
                  fontSize: 'clamp(2.125rem, 3.8vw, 3.25rem)',
                  lineHeight: 1.12,
                  textWrap: 'balance',
                }}
              >
                {t.landing.heroHeadline}
              </h1>
              <p className="mt-5 max-w-2xl text-base text-slate-600 leading-relaxed sm:text-lg">
                {t.landing.heroSubhead}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/problems"
                  className="inline-flex h-11 items-center gap-2 rounded-md bg-blue-700 px-5 text-sm font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{t.landing.exploreProblemsCta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/contests"
                  className="inline-flex h-11 items-center gap-2 rounded-md border border-slate-300 bg-white px-5 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{t.landing.exploreContestsCta}</span>
                </Link>
              </div>
            </div>

            {/* Functional Workspace Preview Card */}
            <div className="lg:col-span-5 flex flex-col justify-between rounded-lg border border-slate-200 bg-white overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                <span className="font-mono text-xs font-medium text-slate-700">
                  CC-101 · Pair Sum Indices
                </span>
                <span className="text-xs font-medium text-emerald-700">C++17 Starter</span>
              </div>
              <pre className="flex-1 overflow-x-auto bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100">
                <code>{`#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n; long long target;
    if (!(cin >> n >> target)) return 0;
    unordered_map<long long, int> seen;
    for (int i = 1; i <= n; ++i) {
        long long x; cin >> x;
        if (seen.count(target - x)) {
            cout << seen[target - x] << ' ' << i << '\\n';
            return 0;
        }
        seen[x] = i;
    }
    cout << -1 << '\\n';
    return 0;
}`}</code>
              </pre>
              <div className="flex items-center justify-between border-t border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600">
                <span className="tabular-nums">Time: 1000 ms · Memory: 256 MB</span>
                <Link
                  to="/problems/CC-101"
                  className="font-medium text-blue-700 hover:underline"
                >
                  Open in workspace
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Platform Statistics Section (Honest Phase 1 reporting) */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
            <h2 className="text-sm font-semibold text-slate-900">
              {t.landing.statsHeading}
            </h2>
            <p className="text-xs text-slate-500">
              Phase 1 structural preview — live user counts activate with PostgreSQL in Phase 2
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {platformStats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-lg border border-slate-200 bg-slate-50/40 p-5"
              >
                <p className="text-xs font-medium text-slate-500">{stat.label}</p>
                <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums font-display">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-slate-500">{stat.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Core Features Section */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {t.landing.featuresHeading}
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Six integrated pillars designed for individual skill progression and
              institutional programming instruction.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {coreFeatures.map((feat) => {
              const Icon = feat.icon;
              return (
                <Link
                  key={feat.number}
                  to={feat.to}
                  className="group flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6 transition-colors hover:border-blue-300 hover:bg-slate-50/50"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-mono font-semibold tabular-nums">
                        {feat.number}
                      </span>
                      <Icon
                        className="h-4 w-4 text-slate-400 group-hover:text-blue-700 transition-colors"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="mt-3 text-base font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                      {feat.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-blue-700">
                    Open module <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. How It Works */}
      <section className="border-b border-slate-200 bg-slate-50/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {t.landing.howItWorksHeading}
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {workflowSteps.map((item) => (
              <div
                key={item.step}
                className="rounded-lg border border-slate-200 bg-white p-5"
              >
                <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                  Step {item.step}
                </span>
                <h3 className="mt-2 text-base font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Featured Problems */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                {t.landing.featuredProblemsHeading}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Inspect sample problem statements and test the Monaco programming workspace.
              </p>
            </div>
            <Link
              to="/problems"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:underline whitespace-nowrap"
            >
              Browse full archive <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {featuredProblems.map((problem) => (
              <ProblemCard key={problem.code} problem={problem} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. Upcoming Contests */}
      <section className="border-b border-slate-200 bg-slate-50/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                {t.landing.upcomingContestsHeading}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Explore upcoming and running contest structures, rules, and problem sets.
              </p>
            </div>
            <Link
              to="/contests"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:underline whitespace-nowrap"
            >
              All contests <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {activeContests.map((contest) => (
              <ContestCard key={contest.slug} contest={contest} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Community & Academic Ecosystem */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-8 rounded-lg border border-slate-200 bg-slate-50 p-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
                <Users className="h-4 w-4" aria-hidden="true" />
                <span>Ecosystem &amp; Localization</span>
              </div>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                {t.landing.communityHeading}
              </h2>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed max-w-2xl">
                Designed for competitive programmers, university departments, instructors, and
                contest organizers. Launches in English with built-in architecture for Bangla
                localization across learning modules and interface navigation.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
              <Link
                to="/organizations"
                className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 hover:bg-slate-100 whitespace-nowrap"
              >
                <Award className="h-4 w-4 text-slate-600" aria-hidden="true" />
                <span>Organizations</span>
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex h-10 items-center gap-2 rounded-md bg-blue-700 px-4 text-sm font-medium text-white hover:bg-blue-800 whitespace-nowrap"
              >
                <span>Open Dashboard</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
