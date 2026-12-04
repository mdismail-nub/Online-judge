import { useEffect, useMemo, useRef, useState } from 'react';
import Editor, { loader } from '@monaco-editor/react';
import * as monaco from 'monaco-editor';
import editorWorker from 'monaco-editor/editor/editor.worker.js?worker';
import { Play, RotateCcw, Send, Terminal } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { PROGRAMMING_LANGUAGES } from '../../data/problems';
import type { Problem, ProgrammingLanguageId, Verdict } from '../../types/domain';
import { Button } from '../ui/Button';
import { Select } from '../ui/Select';
import { VerdictBadge } from '../ui/VerdictBadge';

// Configure Monaco to run 100% locally via Vite worker bundle (no external CDN requests)
if (typeof self !== 'undefined' && !self.MonacoEnvironment) {
  self.MonacoEnvironment = {
    getWorker() {
      return new editorWorker();
    },
  };
}
loader.config({ monaco });

interface LocalActionLog {
  id: string;
  action: 'Run' | 'Submit';
  languageLabel: string;
  timestamp: string;
  verdict: Verdict;
  detail: string;
}

interface CodeWorkspaceEditorProps {
  problem: Problem;
}

const DRAFT_PREFIX = 'cc_workspace_draft_v1';

function getDraftKey(problemCode: string, langId: ProgrammingLanguageId): string {
  return `${DRAFT_PREFIX}:${problemCode}:${langId}`;
}

export function CodeWorkspaceEditor({ problem }: CodeWorkspaceEditorProps) {
  const { isAuthenticated, settings, updateSettings } = useAuth();
  const [languageId, setLanguageId] = useState<ProgrammingLanguageId>(
    settings?.preferredProgrammingLanguage ?? 'cpp17'
  );
  const [editorTheme, setEditorTheme] = useState<'vs' | 'vs-dark'>(
    settings?.editorTheme ?? 'vs'
  );
  const [fontSize, setFontSize] = useState<number>(settings?.editorFontSize ?? 14);
  const hydratedSettingsRef = useRef(false);
  const [activeBottomTab, setActiveBottomTab] = useState<'input' | 'results' | 'history'>('input');
  const [customInput, setCustomInput] = useState<string>(problem.samples[0]?.input ?? '');
  const [actionLogs, setActionLogs] = useState<LocalActionLog[]>([]);
  const [isCallingApi, setIsCallingApi] = useState(false);

  const selectedLang = useMemo(
    () => PROGRAMMING_LANGUAGES.find((l) => l.id === languageId) ?? PROGRAMMING_LANGUAGES[0],
    [languageId]
  );

  const loadDraftOrStarter = (probCode: string, langId: ProgrammingLanguageId): string => {
    const customTemplate = problem.starterTemplates?.[langId];
    const fallback =
      customTemplate ??
      PROGRAMMING_LANGUAGES.find((l) => l.id === langId)?.starterCode ??
      PROGRAMMING_LANGUAGES[0].starterCode;
    try {
      return window.localStorage.getItem(getDraftKey(probCode, langId)) ?? fallback;
    } catch {
      return fallback;
    }
  };

  const [code, setCode] = useState<string>(() =>
    loadDraftOrStarter(problem.code, settings?.preferredProgrammingLanguage ?? 'cpp17')
  );

  // Hydrate workspace preferences once authenticated user settings load
  useEffect(() => {
    if (!settings || hydratedSettingsRef.current) return;
    hydratedSettingsRef.current = true;
    setLanguageId(settings.preferredProgrammingLanguage);
    setEditorTheme(settings.editorTheme);
    setFontSize(settings.editorFontSize);
    setCode(loadDraftOrStarter(problem.code, settings.preferredProgrammingLanguage));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings]);

  // Sync draft when navigating to a different problem
  useEffect(() => {
    setCustomInput(problem.samples[0]?.input ?? '');
    setActionLogs([]);
    setCode(loadDraftOrStarter(problem.code, languageId));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [problem.code]);

  const handleLanguageChange = (nextLang: ProgrammingLanguageId) => {
    setLanguageId(nextLang);
    setCode(loadDraftOrStarter(problem.code, nextLang));
    if (isAuthenticated) {
      void updateSettings({ preferredProgrammingLanguage: nextLang }).catch(() => {});
    }
  };

  const handleThemeChange = (nextTheme: 'vs' | 'vs-dark') => {
    setEditorTheme(nextTheme);
    if (isAuthenticated) {
      void updateSettings({ editorTheme: nextTheme }).catch(() => {});
    }
  };

  const handleFontSizeChange = (nextSize: number) => {
    setFontSize(nextSize);
    if (isAuthenticated) {
      void updateSettings({ editorFontSize: nextSize }).catch(() => {});
    }
  };

  const handleCodeChange = (nextValue: string | undefined) => {
    const val = nextValue ?? '';
    setCode(val);
    try {
      window.localStorage.setItem(getDraftKey(problem.code, languageId), val);
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleResetCode = () => {
    const customTemplate = problem.starterTemplates?.[languageId];
    const starter =
      customTemplate ??
      PROGRAMMING_LANGUAGES.find((l) => l.id === languageId)?.starterCode ??
      PROGRAMMING_LANGUAGES[0].starterCode;
    setCode(starter);
    try {
      window.localStorage.removeItem(getDraftKey(problem.code, languageId));
    } catch {
      // Ignore
    }
  };

  const executePhase1Action = async (action: 'Run' | 'Submit') => {
    if (!code.trim()) {
      setActiveBottomTab('results');
      setActionLogs((prev) => [
        {
          id: `${Date.now()}`,
          action,
          languageLabel: selectedLang.label,
          timestamp: new Date().toLocaleTimeString(),
          verdict: 'Local Preview',
          detail: 'Editor buffer is empty. Write source code before running or submitting.',
        },
        ...prev,
      ]);
      return;
    }

    setIsCallingApi(true);
    setActiveBottomTab('results');

    let serverMessage =
      'Remote code execution is not active in Phase 1. Your draft is saved locally; BullMQ + Judge0 workers will be connected in Phase 2.';

    try {
      const endpoint = action === 'Run' ? '/api/v1/submissions/run' : '/api/v1/submissions';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemCode: problem.code,
          languageId: selectedLang.judge0Id,
          sourceCode: code,
          stdin: action === 'Run' ? customInput : undefined,
        }),
      });
      const data = (await response.json()) as { message?: string };
      if (data?.message) {
        serverMessage = data.message;
      }
    } catch {
      // Fall back cleanly if offline
    } finally {
      setIsCallingApi(false);
    }

    setActionLogs((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        action,
        languageLabel: selectedLang.label,
        timestamp: new Date().toLocaleTimeString(),
        verdict: 'Local Preview',
        detail: `${serverMessage} (Draft bytes: ${new Blob([code]).size})`,
      },
      ...prev,
    ]);
  };

  const latestResult = actionLogs[0] ?? null;

  return (
    <div className="flex h-full flex-col rounded-lg border border-slate-200 bg-white overflow-hidden">
      {/* Editor toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <Select
            aria-label="Programming language"
            value={languageId}
            onChange={(e) => handleLanguageChange(e.target.value as ProgrammingLanguageId)}
            options={PROGRAMMING_LANGUAGES.map((l) => ({
              value: l.id,
              label: l.label,
            }))}
            className="h-9 text-xs"
          />

          <Select
            aria-label="Editor theme"
            value={editorTheme}
            onChange={(e) => handleThemeChange(e.target.value as 'vs' | 'vs-dark')}
            options={[
              { value: 'vs', label: 'Light theme' },
              { value: 'vs-dark', label: 'Dark theme' },
            ]}
            className="h-9 text-xs"
          />

          <Select
            aria-label="Font size"
            value={String(fontSize)}
            onChange={(e) => handleFontSizeChange(Number(e.target.value))}
            options={[
              { value: '12', label: '12 px' },
              { value: '13', label: '13 px' },
              { value: '14', label: '14 px' },
              { value: '16', label: '16 px' },
              { value: '18', label: '18 px' },
            ]}
            className="h-9 text-xs"
          />
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleResetCode} aria-label="Reset editor code">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            aria-label="Run code with custom input"
            onClick={() => void executePhase1Action('Run')}
            disabled={isCallingApi}
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Run</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            aria-label="Submit code to online judge"
            onClick={() => void executePhase1Action('Submit')}
            disabled={isCallingApi}
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Submit</span>
          </Button>
        </div>
      </div>

      {/* Phase 1 honest judge notice */}
      <div className="flex items-center justify-between gap-2 border-b border-blue-100 bg-blue-50/70 px-3 py-1.5 text-xs text-blue-900">
        <span>
          Local draft persistence active. Remote judging (Judge0 + BullMQ) connects in Phase 3.
        </span>
      </div>

      {/* Monaco Editor surface */}
      <div className="min-h-[340px] flex-1 border-b border-slate-200" data-testid="monaco-container">
        <Editor
          height="380px"
          path={`${problem.code}.${selectedLang.extension}`}
          language={selectedLang.monacoLang}
          theme={editorTheme}
          value={code}
          onChange={handleCodeChange}
          options={{
            fontSize,
            fontFamily: "'JetBrains Mono', monospace",
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 4,
            wordWrap: 'off',
            padding: { top: 12, bottom: 12 },
          }}
        />
      </div>

      {/* Bottom workspace drawer: Custom Input, Results, Submission History */}
      <div className="bg-white">
        <div
          role="tablist"
          aria-label="Workspace console tabs"
          className="flex items-center gap-1 border-b border-slate-200 bg-slate-50 px-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeBottomTab === 'input'}
            onClick={() => setActiveBottomTab('input')}
            className={`px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeBottomTab === 'input'
                ? 'border-blue-700 text-blue-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Custom Input
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeBottomTab === 'results'}
            onClick={() => setActiveBottomTab('results')}
            className={`px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeBottomTab === 'results'
                ? 'border-blue-700 text-blue-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Run / Submit Output
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeBottomTab === 'history'}
            onClick={() => setActiveBottomTab('history')}
            className={`px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeBottomTab === 'history'
                ? 'border-blue-700 text-blue-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Local History ({actionLogs.length})
          </button>
        </div>

        <div className="p-3 min-h-[140px]">
          {activeBottomTab === 'input' ? (
            <div>
              <label
                htmlFor="custom-stdin"
                className="block text-xs font-medium text-slate-600 mb-1.5"
              >
                Standard Input (stdin)
              </label>
              <textarea
                id="custom-stdin"
                rows={4}
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-slate-50 p-2.5 font-mono text-xs text-slate-900 focus:border-blue-700 focus:bg-white focus:outline-none"
                placeholder="Paste test input here..."
              />
            </div>
          ) : null}

          {activeBottomTab === 'results' ? (
            latestResult ? (
              <div className="space-y-2 rounded-md border border-slate-200 bg-slate-50 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <VerdictBadge verdict={latestResult.verdict} />
                    <span className="text-xs font-medium text-slate-700">
                      {latestResult.action} · {latestResult.languageLabel}
                    </span>
                  </div>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {latestResult.timestamp}
                  </span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {latestResult.detail}
                </p>
              </div>
            ) : (
              <div className="flex items-center gap-2 py-4 text-xs text-slate-500">
                <Terminal className="h-4 w-4 text-slate-400" aria-hidden="true" />
                <span>
                  Click Run or Submit to test the Phase 1 API boundary and log a local execution check.
                </span>
              </div>
            )
          ) : null}

          {activeBottomTab === 'history' ? (
            actionLogs.length === 0 ? (
              <p className="py-4 text-xs text-slate-500">
                No local run or submit attempts recorded in this session yet.
              </p>
            ) : (
              <ul className="divide-y divide-slate-200 text-xs">
                {actionLogs.map((log) => (
                  <li key={log.id} className="flex items-center justify-between gap-3 py-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <VerdictBadge verdict={log.verdict} />
                      <span className="font-medium text-slate-800 truncate">
                        {log.action} ({log.languageLabel})
                      </span>
                    </div>
                    <span className="font-mono text-slate-500 tabular-nums shrink-0">
                      {log.timestamp}
                    </span>
                  </li>
                ))}
              </ul>
            )
          ) : null}
        </div>
      </div>
    </div>
  );
}
