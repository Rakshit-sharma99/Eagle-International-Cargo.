const Bar = ({ className }) => <div className={`rounded bg-line/70 motion-safe:animate-pulse ${className}`} />;

export default function TrackingSkeleton() {
  return (
    <div role="status" aria-live="polite" className="space-y-5">
      <span className="sr-only">Fetching the latest status from the carrier…</span>
      <div className="bg-white border border-line rounded-3xl px-5 sm:px-8 py-6 space-y-4">
        <Bar className="h-4 w-28" />
        <Bar className="h-14 w-3/4 max-w-md" />
        <Bar className="h-8 w-36" />
      </div>
      <div className="bg-white border border-line rounded-3xl px-5 sm:px-8 py-7 space-y-5">
        <Bar className="h-6 w-48" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex gap-4">
            <Bar className="h-4 w-4 rounded-full shrink-0" />
            <div className="flex-1 space-y-2">
              <Bar className="h-4 w-2/3" />
              <Bar className="h-3 w-1/3" />
            </div>
          </div>
        ))}
      </div>
      <p className="text-sm text-muted" aria-hidden="true">Checking with the carrier. This can take a few seconds.</p>
    </div>
  );
}
