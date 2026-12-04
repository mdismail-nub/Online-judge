import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Code2, Compass, Trophy } from 'lucide-react';
import { ARCHIVE_CONTESTS } from '../../data/contests';
import { COURSES_CATALOG, ROADMAP_TRACKS } from '../../data/ecosystem';
import { ARCHIVE_PROBLEMS } from '../../data/problems';
import { Modal } from '../ui/Modal';
import { SearchInput } from '../ui/SearchInput';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
}

interface SearchHit {
  id: string;
  title: string;
  subtitle: string;
  to: string;
  kind: 'Problem' | 'Contest' | 'Course' | 'Roadmap';
}

export function GlobalSearchModal({ open, onClose }: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const hits = useMemo<SearchHit[]>(() => {
    const q = query.trim().toLowerCase();
    const all: SearchHit[] = [
      ...ARCHIVE_PROBLEMS.map((p) => ({
        id: `p-${p.code}`,
        title: `${p.code}: ${p.title}`,
        subtitle: `${p.difficulty} · ${p.topics.join(', ')}`,
        to: `/problems/${p.code}`,
        kind: 'Problem' as const,
      })),
      ...ARCHIVE_CONTESTS.map((c) => ({
        id: `c-${c.slug}`,
        title: c.title,
        subtitle: `${c.status} · ${c.division}`,
        to: `/contests/${c.slug}`,
        kind: 'Contest' as const,
      })),
      ...COURSES_CATALOG.map((course) => ({
        id: `course-${course.slug}`,
        title: course.title,
        subtitle: `${course.level} · ${course.modulesCount} modules`,
        to: '/courses',
        kind: 'Course' as const,
      })),
      ...ROADMAP_TRACKS.map((track) => ({
        id: `track-${track.slug}`,
        title: track.title,
        subtitle: track.audience,
        to: '/roadmaps',
        kind: 'Roadmap' as const,
      })),
    ];

    if (!q) return all.slice(0, 8);
    return all
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.kind.toLowerCase().includes(q)
      )
      .slice(0, 10);
  }, [query]);

  const handleNavigate = (to: string) => {
    setQuery('');
    onClose();
    navigate(to);
  };

  const renderIcon = (kind: SearchHit['kind']) => {
    switch (kind) {
      case 'Problem':
        return <Code2 className="h-4 w-4 text-blue-700 shrink-0" aria-hidden="true" />;
      case 'Contest':
        return <Trophy className="h-4 w-4 text-amber-700 shrink-0" aria-hidden="true" />;
      case 'Course':
        return <BookOpen className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />;
      case 'Roadmap':
        return <Compass className="h-4 w-4 text-slate-700 shrink-0" aria-hidden="true" />;
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Quick Search" maxWidthClass="max-w-xl">
      <div className="space-y-4">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search problem codes, titles, contests, or topics..."
          ariaLabel="Global search query"
        />

        {hits.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No matching problems, contests, or learning tracks found.
          </p>
        ) : (
          <ul className="divide-y divide-slate-200 max-h-80 overflow-y-auto rounded-md border border-slate-200">
            {hits.map((hit) => (
              <li key={hit.id}>
                <button
                  type="button"
                  onClick={() => handleNavigate(hit.to)}
                  className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {renderIcon(hit.kind)}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {hit.title}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{hit.subtitle}</p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-slate-400 shrink-0">
                    {hit.kind}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}
