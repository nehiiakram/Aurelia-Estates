import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Users, Building2, Clock, MessageSquare, CalendarCheck, UserCheck } from "lucide-react";
import DashboardLayout from "../../components/DashboardLayout";
import StatCard from "../../components/StatCard";
import { PageLoader } from "../../components/LoadingSkeleton";
import { statsService } from "../../services/portalService";
import { useToast } from "../../context/ToastContext";
import { ADMIN_NAV } from "./adminNav";

function ProgressBarRow({ label, count, total, colorClass }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-300">{label}</span>
        <span className="font-bold text-white">
          {count} <span className="text-slate-400 font-normal">({pct}%)</span>
        </span>
      </div>
      <div className="h-2 rounded-full bg-[#071124] overflow-hidden border border-white/5">
        <div
          className={`h-full rounded-full transition-all duration-700 ${colorClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    statsService
      .getAdminStats()
      .then(setStats)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [toast]);

  return (
    <DashboardLayout
      title="Platform Administration"
      subtitle="Monitor users, approve rental listings, and supervise inquiries and visit requests."
      navItems={ADMIN_NAV}
      actions={
        <Link
          to="/admin/listings"
          className="rounded-xl bg-amber-500 hover:bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 transition-all"
        >
          Review Pending ({stats?.properties?.byStatus?.Pending || 0})
        </Link>
      }
    >
      {loading ? (
        <PageLoader label="Loading platform analytics..." />
      ) : (
        <div className="space-y-8">
          {/* Top KPI Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <StatCard
              label="Total Users"
              value={stats?.users?.total || 0}
              subtitle={`${stats?.users?.active || 0} active • ${stats?.users?.suspended || 0} suspended`}
              icon={Users}
              accent="teal"
            />
            <StatCard
              label="Total Listings"
              value={stats?.properties?.total || 0}
              subtitle={`${stats?.properties?.byStatus?.Approved || 0} approved • ${stats?.properties?.byAvailability?.Available || 0} available`}
              icon={Building2}
              accent="gold"
            />
            <StatCard
              label="Pending Approvals"
              value={stats?.properties?.byStatus?.Pending || 0}
              subtitle="Listings awaiting admin review"
              icon={Clock}
              accent="rose"
            />
            <StatCard
              label="Tenant Inquiries"
              value={stats?.inquiries?.total || 0}
              subtitle={`${stats?.inquiries?.byStatus?.New || 0} new • ${stats?.inquiries?.byStatus?.Contacted || 0} contacted`}
              icon={MessageSquare}
              accent="sky"
            />
            <StatCard
              label="Visit Requests"
              value={stats?.visits?.total || 0}
              subtitle={`${stats?.visits?.byStatus?.Pending || 0} pending • ${stats?.visits?.byStatus?.Confirmed || 0} confirmed`}
              icon={CalendarCheck}
              accent="teal"
            />
            <StatCard
              label="Agent Assignments"
              value={stats?.assignments || 0}
              subtitle="Total agent-property assignments"
              icon={UserCheck}
              accent="gold"
            />
          </div>

          {/* Breakdown Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-2xl bg-[#0B1A33] border border-white/10 p-6 space-y-4">
              <h2 className="text-base font-bold text-white">Users by Role</h2>
              <ProgressBarRow
                label="Tenants"
                count={stats?.users?.byRole?.tenant || 0}
                total={stats?.users?.total || 0}
                colorClass="bg-indigo-400"
              />
              <ProgressBarRow
                label="Owners"
                count={stats?.users?.byRole?.owner || 0}
                total={stats?.users?.total || 0}
                colorClass="bg-teal-400"
              />
              <ProgressBarRow
                label="Agents"
                count={stats?.users?.byRole?.agent || 0}
                total={stats?.users?.total || 0}
                colorClass="bg-sky-400"
              />
              <ProgressBarRow
                label="Admins"
                count={stats?.users?.byRole?.admin || 0}
                total={stats?.users?.total || 0}
                colorClass="bg-amber-400"
              />
            </div>

            <div className="rounded-2xl bg-[#0B1A33] border border-white/10 p-6 space-y-4">
              <h2 className="text-base font-bold text-white">Listings Moderation & Status</h2>
              <ProgressBarRow
                label="Approved"
                count={stats?.properties?.byStatus?.Approved || 0}
                total={stats?.properties?.total || 0}
                colorClass="bg-teal-400"
              />
              <ProgressBarRow
                label="Pending Review"
                count={stats?.properties?.byStatus?.Pending || 0}
                total={stats?.properties?.total || 0}
                colorClass="bg-amber-400"
              />
              <ProgressBarRow
                label="Rejected"
                count={stats?.properties?.byStatus?.Rejected || 0}
                total={stats?.properties?.total || 0}
                colorClass="bg-rose-400"
              />
              <div className="pt-2 border-t border-white/10 space-y-3">
                <ProgressBarRow
                  label="Available"
                  count={stats?.properties?.byAvailability?.Available || 0}
                  total={stats?.properties?.total || 0}
                  colorClass="bg-emerald-400"
                />
                <ProgressBarRow
                  label="Rented"
                  count={stats?.properties?.byAvailability?.Rented || 0}
                  total={stats?.properties?.total || 0}
                  colorClass="bg-sky-400"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-[#0B1A33] border border-white/10 p-6 space-y-4">
              <h2 className="text-base font-bold text-white">Visit Workflow Breakdown</h2>
              <ProgressBarRow
                label="Pending"
                count={stats?.visits?.byStatus?.Pending || 0}
                total={stats?.visits?.total || 0}
                colorClass="bg-amber-400"
              />
              <ProgressBarRow
                label="Confirmed"
                count={stats?.visits?.byStatus?.Confirmed || 0}
                total={stats?.visits?.total || 0}
                colorClass="bg-teal-400"
              />
              <ProgressBarRow
                label="Rescheduled"
                count={stats?.visits?.byStatus?.Rescheduled || 0}
                total={stats?.visits?.total || 0}
                colorClass="bg-indigo-400"
              />
              <ProgressBarRow
                label="Completed"
                count={stats?.visits?.byStatus?.Completed || 0}
                total={stats?.visits?.total || 0}
                colorClass="bg-emerald-400"
              />
              <ProgressBarRow
                label="Rejected / Cancelled"
                count={
                  (stats?.visits?.byStatus?.Rejected || 0) +
                  (stats?.visits?.byStatus?.Cancelled || 0)
                }
                total={stats?.visits?.total || 0}
                colorClass="bg-rose-400"
              />
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
