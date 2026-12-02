import { useState, useEffect } from "react";
import { Building2, MessageSquare, CalendarCheck, Clock } from "lucide-react";
import DashboardLayout from "../../components/DashboardLayout";
import StatCard from "../../components/StatCard";
import PropertyCard from "../../components/PropertyCard";
import EmptyState from "../../components/EmptyState";
import { PageLoader } from "../../components/LoadingSkeleton";
import { propertyService, statsService } from "../../services/portalService";
import { useToast } from "../../context/ToastContext";
import { AGENT_NAV } from "./agentNav";

export default function AgentPropertiesPage() {
  const [properties, setProperties] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    Promise.all([propertyService.getManage(), statsService.getDashboardStats()])
      .then(([props, dashStats]) => {
        setProperties(props);
        setStats(dashStats);
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [toast]);

  return (
    <DashboardLayout
      title="Agent Leasing Desk"
      subtitle="Manage your assigned rental portfolio, coordinate prospective tenant inquiries, and conduct property tours."
      navItems={AGENT_NAV}
    >
      {loading ? (
        <PageLoader label="Loading assigned properties..." />
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Assigned Listings"
              value={stats?.assignedProperties || 0}
              icon={Building2}
              accent="teal"
            />
            <StatCard
              label="New Inquiries"
              value={stats?.newInquiries || 0}
              subtitle={`Out of ${stats?.totalInquiries || 0} total`}
              icon={MessageSquare}
              accent="gold"
            />
            <StatCard
              label="Pending Visits"
              value={stats?.pendingVisits || 0}
              icon={Clock}
              accent="rose"
            />
            <StatCard
              label="Confirmed Visits"
              value={stats?.confirmedVisits || 0}
              icon={CalendarCheck}
              accent="sky"
            />
          </div>

          {properties.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No properties assigned yet"
              description="When property owners or admins assign listings to you, they will appear here."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((prop) => (
                <PropertyCard key={prop._id} property={prop} showApprovalStatus />
              ))}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
