import { TrendingUp } from 'lucide-react';
import { EmptyState } from './EmptyState';

export interface RatingPoint {
  label: string;
  rating: number;
}

interface RatingChartProps {
  points: readonly RatingPoint[];
  emptyTitle?: string;
  emptyDescription?: string;
}

export function RatingChart({
  points,
  emptyTitle = 'No rated contest history yet',
  emptyDescription = 'Your rating progression chart will appear once rated contests and backend persistence are active in Phase 2.',
}: RatingChartProps) {
  if (points.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        icon={<TrendingUp className="h-5 w-5" aria-hidden="true" />}
      />
    );
  }

  const width = 560;
  const height = 200;
  const padX = 40;
  const padY = 24;
  const minVal = Math.min(...points.map((p) => p.rating)) - 100;
  const maxVal = Math.max(...points.map((p) => p.rating)) + 100;
  const span = Math.max(100, maxVal - minVal);

  const coords = points.map((p, idx) => {
    const x =
      points.length === 1
        ? width / 2
        : padX + (idx / (points.length - 1)) * (width - padX * 2);
    const y = height - padY - ((p.rating - minVal) / span) * (height - padY * 2);
    return { ...p, x, y };
  });

  const polylinePoints = coords.map((c) => `${c.x},${c.y}`).join(' ');

  return (
    <div className="w-full rounded-lg border border-slate-200 bg-white p-4">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-48 overflow-visible"
        role="img"
        aria-label="Rating history chart"
      >
        {[0, 0.5, 1].map((ratio) => {
          const y = padY + ratio * (height - padY * 2);
          const val = Math.round(maxVal - ratio * span);
          return (
            <g key={ratio}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="#e2e8f0"
                strokeWidth="1"
              />
              <text
                x={padX - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-500 text-[10px] font-mono tabular-nums"
              >
                {val}
              </text>
            </g>
          );
        })}
        {coords.length > 1 ? (
          <polyline
            fill="none"
            stroke="#1d4ed8"
            strokeWidth="2"
            points={polylinePoints}
          />
        ) : null}
        {coords.map((c) => (
          <g key={c.label}>
            <circle cx={c.x} cy={c.y} r="4" fill="#1d4ed8" stroke="#ffffff" strokeWidth="1.5" />
            <text
              x={c.x}
              y={height - 4}
              textAnchor="middle"
              className="fill-slate-500 text-[10px]"
            >
              {c.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
