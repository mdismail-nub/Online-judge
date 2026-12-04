interface LoadingStateProps {
  rows?: number;
  label?: string;
}

export function LoadingState({ rows = 4, label = 'Loading content...' }: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-label={label}
      className="w-full rounded-lg border border-slate-200 bg-white p-4 space-y-3"
    >
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, idx) => (
        <div
          key={idx}
          className="h-9 w-full rounded bg-slate-100"
        />
      ))}
    </div>
  );
}
