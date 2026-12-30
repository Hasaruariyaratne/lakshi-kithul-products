export function ProductCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex animate-pulse flex-col overflow-hidden rounded-2xl border border-parchment-200/14 bg-forest-950/60"
    >
      <div className="aspect-[3/4] w-full bg-forest-900/75" />
      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 space-y-2">
            <div className="h-5 w-3/4 rounded bg-parchment-200/15" />
            <div className="h-3 w-1/2 rounded bg-parchment-200/10" />
          </div>
          <div className="h-5 w-14 rounded bg-gold-400/15" />
        </div>
        <div className="space-y-1.5">
          <div className="h-3 w-full rounded bg-parchment-200/10" />
          <div className="h-3 w-5/6 rounded bg-parchment-200/10" />
        </div>
        <div className="mt-auto pt-3">
          <div className="h-6 w-28 rounded bg-parchment-200/15" />
          <div className="mt-3 h-10 w-full rounded-full bg-gold-400/15" />
        </div>
      </div>
    </div>
  );
}
