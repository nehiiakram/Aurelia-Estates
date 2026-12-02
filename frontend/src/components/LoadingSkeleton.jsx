export function PropertyCardSkeleton() {
  return (
    <div className="rounded-2xl bg-[#0C1D3A] border border-white/10 overflow-hidden">
      <div className="h-56 skeleton-shimmer" />
      <div className="p-5 space-y-3">
        <div className="h-5 w-3/4 rounded-lg skeleton-shimmer" />
        <div className="h-4 w-1/2 rounded-lg skeleton-shimmer" />
        <div className="grid grid-cols-3 gap-2 pt-2">
          <div className="h-8 rounded-lg skeleton-shimmer" />
          <div className="h-8 rounded-lg skeleton-shimmer" />
          <div className="h-8 rounded-lg skeleton-shimmer" />
        </div>
      </div>
    </div>
  );
}

export function PageLoader({ label = "Loading portal..." }) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <div className="relative h-14 w-14">
        <div className="absolute inset-0 rounded-full border-2 border-teal-500/20" />
        <div className="absolute inset-0 rounded-full border-2 border-t-teal-400 border-r-amber-400 animate-spin" />
      </div>
      <p className="text-sm font-medium text-slate-400 tracking-wide">{label}</p>
    </div>
  );
}
