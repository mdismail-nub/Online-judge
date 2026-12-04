import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Building2, Code2, Compass, Trophy, Users } from 'lucide-react';

export function ExplorePage() {
  const modules = [
    {
      title: 'Problem Archive',
      description: 'Browse curated problems across 11 topics with difficulty and status filters.',
      to: '/problems',
      icon: Code2,
    },
    {
      title: 'Programming Contests',
      description: 'Inspect upcoming, running, and past rounds with problem lists and rules.',
      to: '/contests',
      icon: Trophy,
    },
    {
      title: 'Learning Roadmaps',
      description: 'Follow structured milestone tracks from newcomer foundations to ICPC prep.',
      to: '/roadmaps',
      icon: Compass,
    },
    {
      title: 'Courses & Assessments',
      description: 'Curriculum modules, topic exercises, and instructor assessment blueprints.',
      to: '/courses',
      icon: BookOpen,
    },
    {
      title: 'Organizations',
      description: 'Multi-tenant campus club, university department, and camp structures.',
      to: '/organizations',
      icon: Building2,
    },
    {
      title: 'Global Leaderboard',
      description: 'Rating distribution and global standings architecture (populates in Phase 2).',
      to: '/leaderboard',
      icon: Users,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Explore Competitive Coders
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
          Navigate every module of the platform foundation. Core backend judging, ratings, and
          persistence are scheduled for Phase 2.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {modules.map((mod) => {
          const Icon = mod.icon;
          return (
            <Link
              key={mod.to}
              to={mod.to}
              className="group flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6 hover:border-blue-300 hover:bg-slate-50/50 transition-colors"
            >
              <div>
                <Icon className="h-5 w-5 text-blue-700" aria-hidden="true" />
                <h2 className="mt-4 text-base font-semibold text-slate-900 group-hover:text-blue-700">
                  {mod.title}
                </h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {mod.description}
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-blue-700">
                Open <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
