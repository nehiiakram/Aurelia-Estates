import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Calendar, MessageSquare, Clock, CheckCircle, Heart, XCircle, Star } from "lucide-react";
import DashboardLayout from "../../components/DashboardLayout";
import StatCard from "../../components/StatCard";
import StatusBadge from "../../components/StatusBadge";
import ConfirmDialog from "../../components/ConfirmDialog";
import EmptyState from "../../components/EmptyState";
import { PageLoader } from "../../components/LoadingSkeleton";
import { visitService, inquiryService, statsService } from "../../services/portalService";
import { useToast } from "../../context/ToastContext";
import { TENANT_NAV } from "./tenantNav";
import { formatDate, formatCurrency } from "../../utils/format";

export default function TenantDashboardPage() {
  const [visits, setVisits] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const toast = useToast();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [v, i, s] = await Promise.all([
        visitService.list(),
        inquiryService.list(),
        statsService.getDashboardStats(),
      ]);
      setVisits(v);
      setInquiries(i);
      setStats(s);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await visitService.updateStatus(cancelTarget._id, { status: "Cancelled" });
      toast.info("Visit request cancelled.");
      setCancelTarget(null);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <DashboardLayout
      title="Tenant Activity Hub"
      subtitle="Track your scheduled property visits, monitor inquiry replies, and manage saved homes."
      navItems={TENANT_NAV}
      actions={
        <Link
          to="/properties"
          className="rounded-xl bg-gradient-to-r from-teal-500 to-teal-400 px-4 py-2.5 text-sm font-bold text-slate-950 hover:brightness-110 transition-all"
        >
          Find Rentals
        </Link>
      }
    >
      {loading ? (
        <PageLoader label="Loading your visits & inquiries..." />
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="My Visit Requests" value={stats?.myVisits || 0} icon={Calendar} accent="teal" />
            <StatCard label="Pending Visits" value={stats?.pendingVisits || 0} icon={Clock} accent="gold" />
            <StatCard label="Confirmed Tours" value={stats?.confirmedVisits || 0} icon={CheckCircle} accent="sky" />
            <StatCard label="Saved Homes" value={stats?.savedCount || 0} icon={Heart} accent="rose" />
          </div>

          {/* My Visit Requests */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Calendar className="h-5 w-5 text-teal-400" />
              My Visit Requests
            </h2>

            {visits.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="No visit requests yet"
                description="Browse approved rentals and submit a preferred date and time to tour a property."
                action={
                  <Link
                    to="/properties"
                    className="rounded-xl bg-teal-500 px-4 py-2 text-xs font-bold text-slate-950"
                  >
                    Browse Properties
                  </Link>
                }
              />
            ) : (
              <div className="space-y-3">
                {visits.map((v) => (
                  <div
                    key={v._id}
                    className="rounded-2xl bg-[#0B1A33] border border-white/10 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg"
                  >
                    <div className="flex items-start gap-4">
                      {v.property?.images?.[0]?.url && (
                        <img
                          src={v.property.images[0].url}
                          alt={v.property.title}
                          className="h-20 w-28 rounded-xl object-cover border border-white/10 shrink-0 hidden sm:block"
                        />
                      )}
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge label={v.status} />
                          <span className="text-xs text-slate-400">
                            Requested: {formatDate(v.preferredDate)} • {v.preferredTime}
                          </span>
                        </div>
                        <Link
                          to={`/properties/${v.property?._id}`}
                          className="text-base font-bold text-white hover:text-teal-300 block"
                        >
                          {v.property?.title || "Listing"}
                        </Link>
                        <p className="text-xs text-slate-400">
                          {v.property?.location} •{" "}
                          <span className="text-amber-300 font-semibold">
                            {formatCurrency(v.property?.rent)}/mo
                          </span>
                        </p>
                        {v.status === "Rescheduled" && v.rescheduledDate && (
                          <p className="text-xs text-indigo-300 font-medium">
                            Rescheduled to: {formatDate(v.rescheduledDate)} at {v.rescheduledTime}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {["Pending", "Rescheduled"].includes(v.status) && (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(v)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 text-rose-300 hover:bg-rose-500/15 px-3.5 py-2 text-xs font-semibold"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Cancel Request
                        </button>
                      )}
                      {v.status === "Completed" && (
                        <Link
                          to={`/properties/${v.property?._id}`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200 hover:bg-amber-500 hover:text-slate-950 px-3.5 py-2 text-xs font-semibold transition-colors"
                        >
                          <Star className="h-3.5 w-3.5" /> Leave Review
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* My Inquiries */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-amber-400" />
              My Inquiries
            </h2>

            {inquiries.length === 0 ? (
              <EmptyState
                icon={MessageSquare}
                title="No inquiries sent yet"
                description="Send an inquiry on any property details page to contact the owner or agent."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {inquiries.map((inq) => (
                  <div
                    key={inq._id}
                    className="rounded-2xl bg-[#0B1A33] border border-white/10 p-5 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <StatusBadge label={inq.status} />
                      <span className="text-xs text-slate-500">{formatDate(inq.createdAt)}</span>
                    </div>
                    <Link
                      to={`/properties/${inq.property?._id}`}
                      className="text-base font-bold text-white hover:text-teal-300 block"
                    >
                      {inq.property?.title}
                    </Link>
                    <p className="text-sm text-slate-300">{inq.message}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Visit Request"
        description={`Cancel your scheduled visit request for "${cancelTarget?.property?.title}"?`}
        confirmLabel="Cancel Visit"
        variant="danger"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </DashboardLayout>
  );
}
