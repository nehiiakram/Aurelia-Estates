export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/15 bg-[#0A1830]/70 p-10 text-center flex flex-col items-center justify-center gap-3">
      {Icon && (
        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-teal-500/15 to-amber-500/10 border border-teal-400/20 text-teal-300">
          <Icon className="h-7 w-7" />
        </div>
      )}
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      {description && <p className="text-sm text-slate-400 max-w-md">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
