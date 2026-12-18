export default function AdminLoadingSkeleton({ rows = 5 }) {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3].map((k) => (
          <div
            key={k}
            className="h-28 rounded-2xl bg-[#EFE4D2]/70 border border-[#D8C5A8]/60"
          />
        ))}
      </div>
      <div className="rounded-2xl bg-white/80 border border-[#D8C5A8]/60 p-5 space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-12 rounded-xl bg-[#EFE4D2]/60" />
        ))}
      </div>
    </div>
  );
}
