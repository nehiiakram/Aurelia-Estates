import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Check, X, Trash2, UserPlus, Building2, ExternalLink } from "lucide-react";
import DashboardLayout from "../../components/DashboardLayout";
import StatusBadge from "../../components/StatusBadge";
import ConfirmDialog from "../../components/ConfirmDialog";
import EmptyState from "../../components/EmptyState";
import { PageLoader } from "../../components/LoadingSkeleton";
import { propertyService, userService, assignmentService } from "../../services/portalService";
import { useToast } from "../../context/ToastContext";
import { ADMIN_NAV } from "./adminNav";
import { formatCurrency } from "../../utils/format";

export default function AdminListingsPage() {
  const [properties, setProperties] = useState([]);
  const [agents, setAgents] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [assignTarget, setAssignTarget] = useState(null);
  const [selectedAgentId, setSelectedAgentId] = useState("");
  const [processing, setProcessing] = useState(false);

  const toast = useToast();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [props, agentList] = await Promise.all([
        propertyService.getManage({ status: statusFilter || undefined }),
        userService.listAgents(),
      ]);
      setProperties(props);
      setAgents(agentList);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleApprove = async (propertyId) => {
    try {
      await propertyService.review(propertyId, "Approved");
      toast.success("Listing approved and published to public search!");
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleAvailabilityChange = async (propertyId, availability) => {
    try {
      await propertyService.updateAvailability(propertyId, availability);
      setProperties((prev) =>
        prev.map((p) => (p._id === propertyId ? { ...p, availability } : p))
      );
      toast.success(`Availability updated to ${availability}`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRejectConfirm = async () => {
    if (!rejectTarget) return;
    setProcessing(true);
    try {
      await propertyService.review(rejectTarget._id, "Rejected", rejectionReason);
      toast.info("Listing rejected.");
      setRejectTarget(null);
      setRejectionReason("");
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setProcessing(true);
    try {
      await propertyService.remove(deleteTarget._id);
      toast.success("Listing deleted.");
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleAssignAgent = async (e) => {
    e.preventDefault();
    if (!assignTarget || !selectedAgentId) return;
    setProcessing(true);
    try {
      await assignmentService.assign(assignTarget._id, selectedAgentId);
      toast.success("Agent assigned successfully!");
      setAssignTarget(null);
      setSelectedAgentId("");
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <DashboardLayout
      title="Listing Moderation & Approvals"
      subtitle="Approve or reject owner submissions, assign leasing agents, or remove policy-violating listings."
      navItems={ADMIN_NAV}
    >
      <div className="mb-6 flex flex-wrap gap-2">
        {["", "Pending", "Approved", "Rejected"].map((st) => (
          <button
            key={st || "all"}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold border transition-all ${
              statusFilter === st
                ? "bg-amber-500 text-slate-950 border-amber-400"
                : "bg-[#0B1A33] text-slate-300 border-white/10 hover:border-white/25"
            }`}
          >
            {st || "All Listings"}
          </button>
        ))}
      </div>

      {loading ? (
        <PageLoader label="Loading listings..." />
      ) : properties.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No listings in this category"
          description="Listings submitted by owners will appear here for moderation."
        />
      ) : (
        <div className="space-y-4">
          {properties.map((p) => (
            <div
              key={p._id}
              className="rounded-2xl bg-[#0B1A33] border border-white/10 p-5 flex flex-col lg:flex-row gap-5 items-start lg:items-center justify-between shadow-lg"
            >
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center min-w-0">
                <img
                  src={p.images?.[0]?.url}
                  alt={p.title}
                  className="h-24 w-32 rounded-xl object-cover border border-white/10 shrink-0"
                />
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge label={p.status} />
                    <StatusBadge label={p.availability} />
                    <span className="text-xs text-teal-300 font-semibold">{p.propertyType}</span>
                  </div>
                  <h3 className="text-lg font-bold text-white truncate">{p.title}</h3>
                  <p className="text-xs text-slate-400">
                    {p.location} • <strong className="text-amber-300">{formatCurrency(p.rent)}/mo</strong>
                  </p>
                  <p className="text-xs text-slate-400">
                    Owner: <span className="text-slate-200">{p.owner?.name}</span> • Agent:{" "}
                    <span className="text-teal-300">{p.assignedAgent?.name || "Unassigned"}</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  to={`/properties/${p._id}`}
                  className="inline-flex items-center gap-1 rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/5"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> View
                </Link>

                {p.status !== "Approved" && (
                  <button
                    type="button"
                    onClick={() => handleApprove(p._id)}
                    className="inline-flex items-center gap-1 rounded-xl bg-teal-500 hover:bg-teal-400 px-3.5 py-2 text-xs font-bold text-slate-950"
                  >
                    <Check className="h-3.5 w-3.5" /> Approve
                  </button>
                )}

                {p.status !== "Rejected" && (
                  <button
                    type="button"
                    onClick={() => setRejectTarget(p)}
                    className="inline-flex items-center gap-1 rounded-xl border border-amber-500/40 text-amber-300 hover:bg-amber-500/15 px-3 py-2 text-xs font-semibold"
                  >
                    <X className="h-3.5 w-3.5" /> Reject
                  </button>
                )}

                <select
                  value={p.availability}
                  onChange={(e) => handleAvailabilityChange(p._id, e.target.value)}
                  className="rounded-xl bg-[#071124] border border-white/15 px-3 py-2 text-xs font-semibold text-white focus:border-teal-400 focus:outline-none"
                  aria-label="Update property availability"
                >
                  <option value="Available">Available</option>
                  <option value="Rented">Rented</option>
                  <option value="Unavailable">Unavailable</option>
                </select>

                <button
                  type="button"
                  onClick={() => {
                    setAssignTarget(p);
                    setSelectedAgentId(p.assignedAgent?._id || agents[0]?._id || "");
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-sky-400/40 text-sky-300 hover:bg-sky-500/15 px-3 py-2 text-xs font-semibold"
                >
                  <UserPlus className="h-3.5 w-3.5" /> Assign Agent
                </button>

                <button
                  type="button"
                  onClick={() => setDeleteTarget(p)}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-500/40 text-rose-300 hover:bg-rose-500/15 px-3 py-2 text-xs font-semibold"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reject Dialog */}
      <ConfirmDialog
        open={Boolean(rejectTarget)}
        title="Reject Listing"
        description={`Provide an optional reason for rejecting "${rejectTarget?.title}".`}
        confirmLabel="Reject Listing"
        variant="gold"
        loading={processing}
        onConfirm={handleRejectConfirm}
        onCancel={() => {
          setRejectTarget(null);
          setRejectionReason("");
        }}
      >
        <textarea
          rows={3}
          value={rejectionReason}
          onChange={(e) => setRejectionReason(e.target.value)}
          placeholder="e.g., Photos are blurry or rent details are incomplete..."
          className="w-full rounded-xl bg-[#071124] border border-white/10 px-3 py-2 text-sm text-white"
        />
      </ConfirmDialog>

      {/* Delete Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Listing Permanently"
        description={`Delete "${deleteTarget?.title}" and its ImageKit photos, inquiries, and visit requests?`}
        confirmLabel="Delete Listing"
        variant="danger"
        loading={processing}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Assign Agent Modal */}
      {assignTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#0B1A33] border border-white/15 p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Assign Leasing Agent</h3>
            <p className="text-xs text-slate-400">Property: {assignTarget.title}</p>
            <form onSubmit={handleAssignAgent} className="space-y-4">
              {agents.length === 0 ? (
                <p className="text-sm text-amber-300">
                  No active Agent accounts found. Create an Agent user first.
                </p>
              ) : (
                <select
                  required
                  value={selectedAgentId}
                  onChange={(e) => setSelectedAgentId(e.target.value)}
                  className="w-full rounded-xl bg-[#071124] border border-white/10 px-3.5 py-2.5 text-sm text-white"
                >
                  <option value="" disabled>
                    Choose an active agent...
                  </option>
                  {agents.map((a) => (
                    <option key={a._id} value={a._id}>
                      {a.name} ({a.email})
                    </option>
                  ))}
                </select>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAssignTarget(null)}
                  className="rounded-xl px-4 py-2 text-sm text-slate-300 hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={processing || agents.length === 0}
                  className="rounded-xl bg-teal-500 px-4 py-2 text-sm font-bold text-slate-950 disabled:opacity-50"
                >
                  {processing ? "Assigning..." : "Confirm Assignment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
