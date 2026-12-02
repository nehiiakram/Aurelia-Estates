import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  PlusCircle,
  Edit3,
  Trash2,
  UserPlus,
  Building2,
  Clock,
  CheckCircle,
  KeyRound,
} from "lucide-react";
import DashboardLayout from "../../components/DashboardLayout";
import StatCard from "../../components/StatCard";
import StatusBadge from "../../components/StatusBadge";
import ConfirmDialog from "../../components/ConfirmDialog";
import EmptyState from "../../components/EmptyState";
import { PageLoader } from "../../components/LoadingSkeleton";
import {
  propertyService,
  userService,
  assignmentService,
  statsService,
} from "../../services/portalService";
import { useToast } from "../../context/ToastContext";
import { OWNER_NAV } from "./ownerNav";
import { formatCurrency } from "../../utils/format";

export default function OwnerPropertiesPage() {
  const [properties, setProperties] = useState([]);
  const [stats, setStats] = useState(null);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [assignTarget, setAssignTarget] = useState(null);
  const [selectedAgentId, setSelectedAgentId] = useState("");
  const [processing, setProcessing] = useState(false);

  const toast = useToast();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [props, dashStats, agentList] = await Promise.all([
        propertyService.getManage(),
        statsService.getDashboardStats(),
        userService.listAgents(),
      ]);
      setProperties(props);
      setStats(dashStats);
      setAgents(agentList);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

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

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setProcessing(true);
    try {
      await propertyService.remove(deleteTarget._id);
      toast.success("Listing removed.");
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
      toast.success("Agent assigned to property!");
      setAssignTarget(null);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <DashboardLayout
      title="Owner Property Studio"
      subtitle="Publish rental listings, upload ImageKit photography, assign leasing agents, and manage availability."
      navItems={OWNER_NAV}
      actions={
        <Link
          to="/owner/properties/new"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-teal-400 px-4 py-2.5 text-sm font-bold text-slate-950 hover:brightness-110 transition-all shadow-lg"
        >
          <PlusCircle className="h-4 w-4" />
          New Listing
        </Link>
      }
    >
      {loading ? (
        <PageLoader label="Loading your properties..." />
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="My Listings" value={stats?.totalProperties || 0} icon={Building2} accent="teal" />
            <StatCard label="Approved" value={stats?.approvedProperties || 0} icon={CheckCircle} accent="gold" />
            <StatCard label="Pending Approval" value={stats?.pendingProperties || 0} icon={Clock} accent="rose" />
            <StatCard label="Rented Out" value={stats?.rentedProperties || 0} icon={KeyRound} accent="sky" />
          </div>

          {properties.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="You haven't listed any properties yet"
              description="Create your first rental listing with ImageKit photos to submit it for Admin approval."
              action={
                <Link
                  to="/owner/properties/new"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-bold text-slate-950"
                >
                  <PlusCircle className="h-4 w-4" /> Create First Listing
                </Link>
              }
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
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge label={p.status} />
                        <StatusBadge label={p.availability} />
                        <span className="text-xs font-semibold text-teal-300">{p.propertyType}</span>
                      </div>
                      <Link
                        to={`/properties/${p._id}`}
                        className="text-lg font-bold text-white hover:text-teal-300 block truncate"
                      >
                        {p.title}
                      </Link>
                      <p className="text-xs text-slate-400">
                        {p.location} • <strong className="text-amber-300">{formatCurrency(p.rent)}/mo</strong> • {p.bedrooms} Beds • {p.area} sqft
                      </p>
                      <p className="text-xs text-slate-400">
                        Assigned Agent:{" "}
                        <span className="text-teal-300 font-medium">
                          {p.assignedAgent?.name || "None assigned"}
                        </span>
                      </p>
                      {p.status === "Rejected" && p.rejectionReason && (
                        <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/20 rounded-lg px-2.5 py-1">
                          Rejection reason: {p.rejectionReason}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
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

                    <Link
                      to={`/owner/properties/${p._id}/edit`}
                      className="inline-flex items-center gap-1 rounded-xl border border-white/15 text-slate-200 hover:bg-white/5 px-3 py-2 text-xs font-semibold"
                    >
                      <Edit3 className="h-3.5 w-3.5" /> Edit
                    </Link>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(p)}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-500/40 text-rose-300 hover:bg-rose-500/15 px-3 py-2 text-xs font-semibold"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Property Listing"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? All photos on ImageKit and related inquiries/visits will be permanently deleted.`}
        confirmLabel="Delete Listing"
        variant="danger"
        loading={processing}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />

      {assignTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#0B1A33] border border-white/15 p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Assign Leasing Agent</h3>
            <p className="text-xs text-slate-400">Property: {assignTarget.title}</p>
            <form onSubmit={handleAssignAgent} className="space-y-4">
              {agents.length === 0 ? (
                <p className="text-sm text-amber-300">
                  No active Agent accounts are currently registered.
                </p>
              ) : (
                <select
                  required
                  value={selectedAgentId}
                  onChange={(e) => setSelectedAgentId(e.target.value)}
                  className="w-full rounded-xl bg-[#071124] border border-white/10 px-3.5 py-2.5 text-sm text-white"
                >
                  <option value="" disabled>
                    Select an agent...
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
                  {processing ? "Assigning..." : "Assign Agent"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
