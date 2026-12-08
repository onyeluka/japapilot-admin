export default function DashboardLoading() {
  return (
    <div className="space-y-8" aria-busy="true" aria-live="polite">
      <div className="space-y-3 border-b border-line-soft pb-6">
        <div className="h-2.5 w-24 animate-pulse rounded bg-line" />
        <div className="h-7 w-64 animate-pulse rounded bg-line" />
        <div className="h-3 w-full max-w-xl animate-pulse rounded bg-line-soft" />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((key) => (
          <div
            key={key}
            className="h-28 animate-pulse rounded-lg border border-line-soft bg-paper"
          />
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((key) => (
          <div
            key={key}
            className="h-44 animate-pulse rounded-lg border border-line-soft bg-paper"
          />
        ))}
      </div>
      <span className="sr-only">Loading</span>
    </div>
  );
}
