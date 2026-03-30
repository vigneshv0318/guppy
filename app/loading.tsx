export default function Loading() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="glass-panel rounded-[28px] border border-white/10 bg-slate-950/55 p-0 shadow-glow">
          <div className="relative h-64 overflow-hidden bg-white/5">
            <div className="absolute inset-y-0 left-0 w-1/2 animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          </div>
          <div className="space-y-4 p-6">
            <div className="h-4 rounded-full bg-white/10" />
            <div className="h-4 w-2/3 rounded-full bg-white/10" />
            <div className="h-12 rounded-2xl bg-white/10" />
          </div>
        </div>
      ))}
    </div>
  );
}
