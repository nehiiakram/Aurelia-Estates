import { useState, useEffect, useCallback } from "react";
import { CalendarCheck } from "lucide-react";
import DashboardLayout from "../../components/DashboardLayout";
import StatusBadge from "../../components/StatusBadge";
import EmptyState from "../../components/EmptyState";
import { PageLoader } from "../../components/LoadingSkeleton";
import { visitService } from "../../services/portalService";
import { useToast } from "../../context/ToastContext";
import { AGENT_NAV } from "./agentNav";
import { formatDate } from "../../utils/format";

export default function AgentVisitsPage() {
  const [visits, setVisits] = useState([]);
  const [notesDraft, setNotesDraft] = useState({});
  const [loading, setLoading] = useState(true);

  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduledDate, setRescheduledDate] = useState("");
  const [rescheduledTime, setRescheduledTime] = useState("11:00 AM");

  const toast = useToast();

  const loadVisits = useCallback(async () => {
    setLoading(true);
    try {
      const list = await visitService.list();
      setVisits(list);
      const map = {};
      list.forEach((v) => {
        map[v._id] = v.internalNotes || "";
      });
      setNotesDraft(map);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadVisits();
  }, [loadVisits]);

  const handleAction = async (visitId, status, extra = {}) => {
    try {
      await visitService.updateStatus(visitId, {
        status,
        internalNotes: notesDraft[visitId] ?? "",
        ...extra,
      });
      toast.success(`Visit request ${status.toLowerCase()}`);
      loadVisits();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!rescheduleTarget) return;
    await handleAction(rescheduleTarget._id, "Rescheduled", {
      rescheduledDate,
      rescheduledTime,
    });
    setRescheduleTarget(null);
  };

  return (
    <DashboardLayout
      title="Visit Requests Management"
      subtitle="Confirm, reschedule, reject, or complete property visits for your assigned listings."
      navItems={AGENT_NAV}
    >
      {loading ? (
        <PageLoader label="Loading visit schedule..." />
      ) : visits.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No visit requests assigned"
          description="Visit schedules requested by tenants for your assigned properties will appear here."
        />
      ) : (
        <div className="space-y-4">
          {visits.map((v) => (
            <div
              key={v._id}
              className="rounded-2xl bg-[#0B1A33] border border-white/10 p-5 space-y-4 shadow-lg"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge label={v.status} />
                    <span className="text-xs text-slate-400">
                      Preferred: {formatDate(v.preferredDate)} at {v.preferredTime}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white">{v.property?.title}</h3>
                  <p className="text-xs text-slate-300">
                    Tenant: <strong>{v.tenant?.name}</strong> • {v.tenant?.email}
                    {v.tenant?.phone ? ` • ${v.tenant.phone}` : ""}
                  </p>
                  {v.message && <p className="text-sm text-slate-300 italic">"{v.message}"</p>}
                  {v.status === "Rescheduled" && v.rescheduledDate && (
                    <p className="text-xs text-indigo-300">
                      New Slot: {formatDate(v.rescheduledDate)} at {v.rescheduledTime}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {["Pending", "Rescheduled"].includes(v.status) && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleAction(v._id, "Confirmed")}
                        className="rounded-xl bg-teal-500 hover:bg-teal-400 px-3.5 py-2 text-xs font-bold text-slate-950"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRescheduleTarget(v);
                          setRescheduledDate(
                            new Date(v.preferredDate).toISOString().split("T")[0]
                          );
                          setRescheduledTime(v.preferredTime);
                        }}
                        className="rounded-xl border border-indigo-400/40 text-indigo-300 hover:bg-indigo-500/15 px-3 py-2 text-xs font-semibold"
                      >
                        Reschedule
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAction(v._id, "Rejected")}
                        className="rounded-xl border border-rose-500/40 text-rose-300 hover:bg-rose-500/15 px-3 py-2 text-xs font-semibold"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {v.status === "Confirmed" && (
                    <button
                      type="button"
                      onClick={() => handleAction(v._id, "Completed")}
                      className="rounded-xl bg-amber-500 hover:bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950"
                    >
                      Mark Completed
                    </button>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-white/10">
                <input
                  type="text"
                  value={notesDraft[v._id] ?? ""}
                  onChange={(e) =>
                    setNotesDraft((prev) => ({ ...prev, [v._id]: e.target.value }))
                  }
                  placeholder="Internal notes (saved automatically when you Confirm/Reschedule/Reject/Complete)..."
                  className="w-full rounded-xl bg-[#071124] border border-white/10 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-teal-400 focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#0B1A33] border border-white/15 p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Reschedule Visit</h3>
            <p className="text-xs text-slate-400">{rescheduleTarget.property?.title}</p>
            <form onSubmit={handleRescheduleSubmit} className="space-y-3">
              <input
                type="date"
                required
                value={rescheduledDate}
                onChange={(e) => setRescheduledDate(e.target.value)}
                className="w-full rounded-xl bg-[#071124] border border-white/10 px-3.5 py-2.5 text-sm text-white"
              />
              <input
                type="text"
                required
                value={rescheduledTime}
                onChange={(e) => setRescheduledTime(e.target.value)}
                placeholder="e.g., 04:00 PM"
                className="w-full rounded-xl bg-[#071124] border border-white/10 px-3.5 py-2.5 text-sm text-white"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRescheduleTarget(null)}
                  className="rounded-xl px-4 py-2 text-sm text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-teal-500 px-4 py-2 text-sm font-bold text-slate-950"
                >
                  Save New Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
