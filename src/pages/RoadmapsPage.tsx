import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ROADMAP_TRACKS } from '../data/ecosystem';

export function RoadmapsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Learning Roadmaps
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Curated milestone tracks pairing algorithmic concepts directly with problems in the
          archive.
        </p>
      </div>

      <div className="mt-8 space-y-8">
        {ROADMAP_TRACKS.map((track) => (
          <section
            key={track.slug}
            className="rounded-lg border border-slate-200 bg-white p-6"
          >
            <div className="border-b border-slate-200 pb-4">
              <p className="text-xs font-medium text-blue-700">{track.audience}</p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">{track.title}</h2>
              <p className="mt-2 text-sm text-slate-600 max-w-3xl">{track.description}</p>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {track.steps.map((step) => (
                <div
                  key={step.order}
                  className="flex flex-col justify-between rounded-md border border-slate-200 bg-slate-50/50 p-4"
                >
                  <div>
                    <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                      Milestone 0{step.order}
                    </span>
                    <h3 className="mt-1.5 text-sm font-semibold text-slate-900">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                      {step.focus}
                    </p>
                    <p className="mt-2 text-xs text-slate-500">
                      {step.topics.join(' · ')}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200 pt-3">
                    {step.recommendedProblems.map((code) => (
                      <Link
                        key={code}
                        to={`/problems/${code}`}
                        className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs font-medium text-blue-700 hover:border-blue-400"
                      >
                        {code}
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
