import { useState } from 'react';
import { BookOpen, Clock, Layers } from 'lucide-react';
import { COURSES_CATALOG } from '../data/ecosystem';
import { Button } from '../components/ui/Button';

export function CoursesPage() {
  const [selectedLevel, setSelectedLevel] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [enrolledSlugs, setEnrolledSlugs] = useState<string[]>([]);

  const visibleCourses =
    selectedLevel === 'All'
      ? COURSES_CATALOG
      : COURSES_CATALOG.filter((c) => c.level === selectedLevel);

  const togglePreviewEnroll = (slug: string) => {
    setEnrolledSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Courses &amp; Assessments
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Structured computer science and competitive programming curricula. Interactive quizzes
            and persistent course progress connect in Phase 2.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-md border border-slate-200 bg-slate-100 p-1">
          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setSelectedLevel(level)}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                selectedLevel === level
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
        {visibleCourses.map((course) => {
          const isSaved = enrolledSlugs.includes(course.slug);
          return (
            <div
              key={course.slug}
              className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-medium text-blue-700">{course.level}</span>
                  <span>{course.modulesCount} modules</span>
                </div>
                <h2 className="mt-3 text-lg font-semibold text-slate-900">{course.title}</h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{course.summary}</p>
                <p className="mt-3 text-xs text-slate-500">{course.topics.join(' · ')}</p>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 text-xs text-slate-500 tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                    {course.modulesCount}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {course.estimatedHours}h
                  </span>
                </div>

                <Button
                  variant={isSaved ? 'outline' : 'primary'}
                  size="sm"
                  onClick={() => togglePreviewEnroll(course.slug)}
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isSaved ? 'Bookmarked locally' : 'Bookmark syllabus'}</span>
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
