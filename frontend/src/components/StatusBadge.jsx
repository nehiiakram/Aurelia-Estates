const BADGE_STYLES = {
  // Listing Approval Status
  Approved: "bg-teal-500/15 text-teal-300 border-teal-400/30",
  Pending: "bg-amber-500/15 text-amber-300 border-amber-400/30",
  Rejected: "bg-rose-500/15 text-rose-300 border-rose-400/30",

  // Availability
  Available: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
  Rented: "bg-sky-500/15 text-sky-300 border-sky-400/30",
  Unavailable: "bg-slate-500/20 text-slate-300 border-slate-400/30",

  // Inquiries
  New: "bg-amber-500/15 text-amber-300 border-amber-400/30",
  Contacted: "bg-teal-500/15 text-teal-300 border-teal-400/30",
  Closed: "bg-slate-500/20 text-slate-300 border-slate-400/30",

  // Visits
  Confirmed: "bg-teal-500/15 text-teal-300 border-teal-400/30",
  Rescheduled: "bg-indigo-500/15 text-indigo-300 border-indigo-400/30",
  Cancelled: "bg-slate-500/20 text-slate-400 border-slate-500/30",
  Completed: "bg-amber-400/20 text-amber-200 border-amber-400/40",

  // User status
  Active: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
  Suspended: "bg-rose-500/15 text-rose-300 border-rose-400/30",

  // Roles
  admin: "bg-amber-500/20 text-amber-200 border-amber-400/40",
  owner: "bg-teal-500/15 text-teal-300 border-teal-400/30",
  agent: "bg-sky-500/15 text-sky-300 border-sky-400/30",
  tenant: "bg-indigo-500/15 text-indigo-300 border-indigo-400/30",
};

export default function StatusBadge({ label, className = "" }) {
  const style = BADGE_STYLES[label] || "bg-slate-700/40 text-slate-200 border-white/10";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize tracking-wide ${style} ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {label}
    </span>
  );
}
