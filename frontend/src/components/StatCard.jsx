export default function StatCard({ label, value, subtitle, icon: Icon, accent = "teal" }) {
  const accentStyles =
    accent === "gold"
      ? "from-amber-500/20 to-amber-600/5 border-amber-400/25 text-amber-300"
      : accent === "sky"
      ? "from-sky-500/20 to-sky-600/5 border-sky-400/25 text-sky-300"
      : accent === "rose"
      ? "from-rose-500/20 to-rose-600/5 border-rose-400/25 text-rose-300"
      : "from-teal-500/20 to-teal-600/5 border-teal-400/25 text-teal-300";

  return (
    <div className="rounded-2xl bg-[#0C1D3A]/90 border border-white/10 p-5 hover:border-teal-400/30 transition-all duration-300 shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
          <p className="mt-2 text-3xl font-bold text-white tracking-tight">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl bg-gradient-to-br border ${accentStyles}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
