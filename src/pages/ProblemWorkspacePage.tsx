import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Copy } from 'lucide-react';
import { CodeWorkspaceEditor } from '../components/domain/CodeWorkspaceEditor';
import { DifficultyBadge } from '../components/ui/DifficultyBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { ARCHIVE_PROBLEMS } from '../data/problems';

export function ProblemWorkspacePage() {
  const { code } = useParams<{ code: string }>();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const problem = ARCHIVE_PROBLEMS.find(
    (p) => p.code.toLowerCase() === (code ?? '').toLowerCase() || p.slug === code
  );

  if (!problem) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          title="Problem not found"
          description={`No problem matching "${code ?? ''}" exists in the Phase 1 archive.`}
          action={
            <Link
              to="/problems"
              className="inline-flex h-10 items-center rounded-md bg-blue-700 px-4 text-sm font-medium text-white hover:bg-blue-800"
            >
              Return to Problem Archive
            </Link>
          }
        />
      </div>
    );
  }

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/problems"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Archive</span>
        </Link>

        <span className="font-mono text-xs text-slate-500 tabular-nums">
          Time Limit: {problem.timeLimitMs} ms · Memory Limit: {problem.memoryLimitMb} MB
        </span>
      </div>

      {/* Split-pane workspace */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        {/* Left panel: Problem statement */}
        <article className="lg:col-span-5 rounded-lg border border-slate-200 bg-white p-5 sm:p-6 space-y-6">
          <header className="border-b border-slate-200 pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-slate-500">
                {problem.code}
              </span>
              <DifficultyBadge difficulty={problem.difficulty} />
            </div>
            <h1 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl">
              {problem.title}
            </h1>
            <p className="mt-2 text-xs text-slate-500">{problem.topics.join(' · ')}</p>
          </header>

          <section className="space-y-2">
            <h2 className="text-sm font-semibold text-slate-900">Problem Statement</h2>
            <p className="text-sm text-slate-700 leading-relaxed">{problem.statement}</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-semibold text-slate-900">Input</h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              {problem.inputDescription}
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-semibold text-slate-900">Output</h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              {problem.outputDescription}
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-semibold text-slate-900">Constraints</h2>
            <ul className="list-disc pl-5 space-y-1 font-mono text-xs text-slate-700">
              {problem.constraints.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">Samples</h2>
            {problem.samples.map((sample, index) => (
              <div
                key={sample.id}
                className="rounded-md border border-slate-200 bg-slate-50/60 overflow-hidden"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                  <div className="p-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-slate-600">
                        Sample Input {index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleCopy(`in-${sample.id}`, sample.input)}
                        aria-label={`Copy sample input ${index + 1}`}
                        className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                      >
                        {copiedId === `in-${sample.id}` ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-700" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="font-mono text-xs text-slate-900 whitespace-pre-wrap">
                      {sample.input}
                    </pre>
                  </div>

                  <div className="p-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-slate-600">
                        Sample Output {index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleCopy(`out-${sample.id}`, sample.output)}
                        aria-label={`Copy sample output ${index + 1}`}
                        className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                      >
                        {copiedId === `out-${sample.id}` ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-700" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="font-mono text-xs text-slate-900 whitespace-pre-wrap">
                      {sample.output}
                    </pre>
                  </div>
                </div>
                {sample.explanation ? (
                  <div className="border-t border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
                    {sample.explanation}
                  </div>
                ) : null}
              </div>
            ))}
          </section>
        </article>

        {/* Right panel: Monaco Editor & Workspace */}
        <section className="lg:col-span-7 min-w-0">
          <CodeWorkspaceEditor problem={problem} />
        </section>
      </div>
    </div>
  );
}
