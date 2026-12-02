import { useState, useEffect, useCallback } from "react";
import { MessageSquare, Save } from "lucide-react";
import DashboardLayout from "../../components/DashboardLayout";
import StatusBadge from "../../components/StatusBadge";
import EmptyState from "../../components/EmptyState";
import { PageLoader } from "../../components/LoadingSkeleton";
import { inquiryService } from "../../services/portalService";
import { useToast } from "../../context/ToastContext";
import { AGENT_NAV } from "./agentNav";
import { formatDate } from "../../utils/format";

export default function AgentInquiriesPage() {
  const [inquiries, setInquiries] = useState([]);
  const [notesDraft, setNotesDraft] = useState({});
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const loadInquiries = useCallback(async () => {
    setLoading(true);
    try {
      const list = await inquiryService.list();
      setInquiries(list);
      const map = {};
      list.forEach((i) => {
        map[i._id] = i.internalNotes || "";
      });
      setNotesDraft(map);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadInquiries();
  }, [loadInquiries]);

  const handleUpdate = async (id, status) => {
    try {
      await inquiryService.updateStatus(id, {
        status,
        internalNotes: notesDraft[id] ?? "",
      });
      toast.success("Inquiry updated");
      loadInquiries();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <DashboardLayout
      title="Assigned Property Inquiries"
      subtitle="Follow up on tenant questions, update status, and record private leasing notes."
      navItems={AGENT_NAV}
    >
      {loading ? (
        <PageLoader label="Loading inquiries..." />
      ) : inquiries.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No inquiries for your assigned listings"
          description="Incoming inquiries from tenants will appear here."
        />
      ) : (
        <div className="space-y-4">
          {inquiries.map((inq) => (
            <div
              key={inq._id}
              className="rounded-2xl bg-[#0B1A33] border border-white/10 p-5 space-y-4 shadow-lg"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <StatusBadge label={inq.status} />
                  <span className="text-xs text-slate-400">{formatDate(inq.createdAt)}</span>
                </div>
                <select
                  value={inq.status}
                  onChange={(e) => handleUpdate(inq._id, e.target.value)}
                  className="rounded-xl bg-[#071124] border border-white/15 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              <div>
                <h3 className="text-base font-bold text-white">{inq.property?.title}</h3>
                <p className="mt-1 text-sm text-slate-200">{inq.message}</p>
                <p className="mt-1 text-xs text-slate-400">
                  Tenant: <strong className="text-slate-200">{inq.tenant?.name}</strong> •{" "}
                  {inq.tenant?.email} {inq.tenant?.phone ? `• ${inq.tenant.phone}` : ""}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-white/10">
                <input
                  type="text"
                  value={notesDraft[inq._id] ?? ""}
                  onChange={(e) =>
                    setNotesDraft((prev) => ({ ...prev, [inq._id]: e.target.value }))
                  }
                  placeholder="Add internal agent notes..."
                  className="flex-1 rounded-xl bg-[#071124] border border-white/10 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-teal-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleUpdate(inq._id, inq.status)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-500/20 border border-teal-400/40 px-4 py-2 text-xs font-semibold text-teal-200 hover:bg-teal-500 hover:text-slate-950 transition-colors"
                >
                  <Save className="h-3.5 w-3.5" /> Save Note
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
