import { useState, useEffect } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import StatusBadge from "../../components/StatusBadge";
import { PageLoader } from "../../components/LoadingSkeleton";
import { inquiryService, visitService, assignmentService } from "../../services/portalService";
import { useToast } from "../../context/ToastContext";
import { ADMIN_NAV } from "./adminNav";
import { formatDate } from "../../utils/format";

export default function AdminActivityPage() {
  const [tab, setTab] = useState("visits");
  const [visits, setVisits] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    Promise.all([
      visitService.list(),
      inquiryService.list(),
      assignmentService.list(),
    ])
      .then(([v, i, a]) => {
        setVisits(v);
        setInquiries(i);
        setAssignments(a);
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [toast]);

  return (
    <DashboardLayout
      title="Platform Inquiries, Visits & Assignments"
      subtitle="Full administrative audit view across all tenant inquiries, tour schedules, and agent assignments."
      navItems={ADMIN_NAV}
    >
      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { id: "visits", label: `Visit Requests (${visits.length})` },
          { id: "inquiries", label: `Inquiries (${inquiries.length})` },
          { id: "assignments", label: `Agent Assignments (${assignments.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold border transition-all ${
              tab === t.id
                ? "bg-teal-500 text-slate-950 border-teal-400"
                : "bg-[#0B1A33] text-slate-300 border-white/10"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <PageLoader label="Loading platform records..." />
      ) : tab === "visits" ? (
        <div className="space-y-3">
          {visits.map((v) => (
            <div
              key={v._id}
              className="rounded-2xl bg-[#0B1A33] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <StatusBadge label={v.status} />
                  <span className="text-xs text-slate-400">
                    Preferred: {formatDate(v.preferredDate)} at {v.preferredTime}
                  </span>
                </div>
                <p className="font-bold text-white">{v.property?.title || "Property"}</p>
                <p className="text-xs text-slate-400">
                  Tenant: <span className="text-slate-200">{v.tenant?.name}</span> ({v.tenant?.email})
                </p>
                {v.internalNotes && (
                  <p className="mt-1 text-xs text-teal-300">Note: {v.internalNotes}</p>
                )}
              </div>
              <div className="text-xs text-slate-400 sm:text-right">
                <p>Created: {formatDate(v.createdAt)}</p>
                {v.reviewedBy && <p>Reviewed by: {v.reviewedBy.name}</p>}
              </div>
            </div>
          ))}
          {visits.length === 0 && <p className="text-sm text-slate-400">No visit requests yet.</p>}
        </div>
      ) : tab === "inquiries" ? (
        <div className="space-y-3">
          {inquiries.map((inq) => (
            <div
              key={inq._id}
              className="rounded-2xl bg-[#0B1A33] border border-white/10 p-4 space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <StatusBadge label={inq.status} />
                <span className="text-xs text-slate-500">{formatDate(inq.createdAt)}</span>
              </div>
              <p className="font-bold text-white">{inq.property?.title}</p>
              <p className="text-sm text-slate-300">{inq.message}</p>
              <p className="text-xs text-slate-400">
                From: {inq.tenant?.name} ({inq.tenant?.email})
              </p>
            </div>
          ))}
          {inquiries.length === 0 && <p className="text-sm text-slate-400">No inquiries yet.</p>}
        </div>
      ) : (
        <div className="space-y-3">
          {assignments.map((a) => (
            <div
              key={a._id}
              className="rounded-2xl bg-[#0B1A33] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div>
                <p className="font-bold text-white">{a.property?.title}</p>
                <p className="text-xs text-slate-300">
                  Assigned Agent: <span className="text-teal-300 font-semibold">{a.agent?.name}</span> ({a.agent?.email})
                </p>
              </div>
              <div className="text-xs text-slate-400 sm:text-right">
                <p>Assigned by: {a.assignedBy?.name} ({a.assignedBy?.role})</p>
                <p>{formatDate(a.assignedAt)}</p>
              </div>
            </div>
          ))}
          {assignments.length === 0 && <p className="text-sm text-slate-400">No agent assignments yet.</p>}
        </div>
      )}
    </DashboardLayout>
  );
}
