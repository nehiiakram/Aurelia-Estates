import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import DashboardLayout from "../../components/DashboardLayout";
import PropertyCard from "../../components/PropertyCard";
import EmptyState from "../../components/EmptyState";
import { PageLoader } from "../../components/LoadingSkeleton";
import { userService } from "../../services/portalService";
import { useToast } from "../../context/ToastContext";
import { TENANT_NAV } from "./tenantNav";

export default function TenantSavedPage() {
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    userService
      .getSaved()
      .then(setSaved)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [toast]);

  const handleToggleSave = async (propertyId) => {
    try {
      await userService.toggleSaved(propertyId);
      setSaved((prev) => prev.filter((p) => p._id !== propertyId));
      toast.info("Removed from saved properties");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <DashboardLayout
      title="Saved Residences"
      subtitle="Compare and revisit rental properties you have bookmarked."
      navItems={TENANT_NAV}
    >
      {loading ? (
        <PageLoader label="Loading saved properties..." />
      ) : saved.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No saved properties yet"
          description="Tap the heart icon on any listing to save it here for quick comparison."
          action={
            <Link
              to="/properties"
              className="rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-bold text-slate-950"
            >
              Browse Rentals
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {saved.map((prop) => (
            <PropertyCard
              key={prop._id}
              property={prop}
              isSaved
              onToggleSave={handleToggleSave}
            />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
