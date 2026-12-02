import { useState, useEffect, useCallback } from "react";
import { Calendar, MessageSquare } from "lucide-react";
import DashboardLayout from "../../components/DashboardLayout";
import StatusBadge from "../../components/StatusBadge";
import EmptyState from "../../components/EmptyState";
import { PageLoader } from "../../components/LoadingSkeleton";
import { inquiryService, visitService } from "../../services/portalService";
import { useToast } from "../../context/ToastContext";
import { OWNER_NAV } from "./ownerNav";
import { formatDate } from "../../utils/format";

export default function OwnerInquiriesVisitsPage() {
  const [tab, setTab] = useState("visits");
  const [visits, setVisits] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduledDate, setRescheduledDate] = useState("");
  const [rescheduledTime, setRescheduledTime] = useState("11:00 AM");
  const [visitNotes, setVisitNotes] = useState("");

  const toast = useToast();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [v, i] = await Promise.all([visitService.list(), inquiryService.list()]);
      setVisits(v);
      setInquiries(i);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleVisitAction = async (visitId, status, extra = {}) => {
    try {
      await visitService.updateStatus(visitId, { status, ...extra });
      toast.success(`Visit marked as ${status}`);
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!rescheduleTarget) return;
    await handleVisitAction(rescheduleTarget._id, "Rescheduled", {
      rescheduledDate,
      rescheduledTime,
      internalNotes: visitNotes,
    });
    setRescheduleTarget(null);
    setVisitNotes("");
  };

  const handleInquiryStatus = async (inquiryId, status) => {
    try {
      await inquiryService.updateStatus(inquiryId, { status });
      toast.success(`Inquiry marked ${status}`);
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <DashboardLayout
      title="Property Inquiries & Visit Requests"
      subtitle="Respond directly to prospective tenants or review tour schedules for your properties."
      navItems={OWNER_NAV}
    >
      <div className="mb-6 flex gap-2">
        <button
          type="button"
          onClick={() => setTab("visits")}
          className={`rounded-xl px-4 py-2 text-xs font-semibold border transition-all ${
            tab === "visits"
              ? "bg-teal-500 text-slate-950 border-teal-400"
              : "bg-[#0B1A33] text-slate-300 border-white/10"
          }`}
        >
          Visit Requests ({visits.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("inquiries")}
          className={`rounded-xl px-4 py-2 text-xs font-semibold border transition-all ${
            tab === "inquiries"
              ? "bg-teal-500 text-slate-950 border-teal-400"
              : "bg-[#0B1A33] text-slate-300 border-white/10"
          }`}
        >
          Inquiries ({inquiries.length})
        </button>
      </div>

      {loading ? (
        <PageLoader label="Loading tenant requests..." />
      ) : tab === "visits" ? (
        visits.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No visit requests yet"
            description="When tenants request tours for your approved listings, they will appear here."
          />
        ) : (
          <div className="space-y-4">
            {visits.map((v) => (
              <div
                key={v._id}
                className="rounded-2xl bg-[#0B1A33] border border-white/10 p-5 flex flex-col lg:flex-row justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge label={v.status} />
                    <span className="text-xs text-slate-400">
                      Requested: {formatDate(v.preferredDate)} at {v.preferredTime}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white">{v.property?.title}</h3>
                  <p className="text-xs text-slate-300">
                    Tenant: <strong>{v.tenant?.name}</strong> ({v.tenant?.email}
                    {v.tenant?.phone ? ` • ${v.tenant.phone}` : ""})
                  </p>
                  {v.message && <p className="text-sm text-slate-300 italic">"{v.message}"</p>}
                  {v.status === "Rescheduled" && v.rescheduledDate && (
                    <p className="text-xs text-indigo-300">
                      Rescheduled to: {formatDate(v.rescheduledDate)} at {v.rescheduledTime}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {["Pending", "Rescheduled"].includes(v.status) && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleVisitAction(v._id, "Confirmed")}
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
                        onClick={() => handleVisitAction(v._id, "Rejected")}
                        className="rounded-xl border border-rose-500/40 text-rose-300 hover:bg-rose-500/15 px-3 py-2 text-xs font-semibold"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {v.status === "Confirmed" && (
                    <button
                      type="button"
                      onClick={() => handleVisitAction(v._id, "Completed")}
                      className="rounded-xl bg-amber-500 hover:bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950"
                    >
                      Mark Completed
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      ) : inquiries.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No inquiries yet"
          description="Questions submitted by tenants on your listings will appear here."
        />
      ) : (
        <div className="space-y-4">
          {inquiries.map((inq) => (
            <div
              key={inq._id}
              className="rounded-2xl bg-[#0B1A33] border border-white/10 p-5 flex flex-col sm:flex-row justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <StatusBadge label={inq.status} />
                  <span className="text-xs text-slate-400">{formatDate(inq.createdAt)}</span>
                </div>
                <h3 className="text-base font-bold text-white">{inq.property?.title}</h3>
                <p className="text-sm text-slate-200">{inq.message}</p>
                <p className="text-xs text-slate-400">
                  Tenant: {inq.tenant?.name} ({inq.tenant?.email})
                </p>
              </div>
              <div className="flex items-start gap-2 shrink-0">
                <select
                  value={inq.status}
                  onChange={(e) => handleInquiryStatus(inq._id, e.target.value)}
                  className="rounded-xl bg-[#071124] border border-white/15 px-3 py-2 text-xs font-semibold text-white"
                >
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#0B1A33] border border-white/15 p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Reschedule Property Visit</h3>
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
                placeholder="e.g., 03:30 PM"
                className="w-full rounded-xl bg-[#071124] border border-white/10 px-3.5 py-2.5 text-sm text-white"
              />
              <textarea
                rows={2}
                value={visitNotes}
                onChange={(e) => setVisitNotes(e.target.value)}
                placeholder="Internal or tenant note..."
                className="w-full rounded-xl bg-[#071124] border border-white/10 px-3.5 py-2 text-sm text-white"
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
                  Confirm New Time
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
