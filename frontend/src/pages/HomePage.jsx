import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  MapPin,
  ShieldCheck,
  KeyRound,
  CalendarCheck,
  Sparkles,
  ArrowRight,
  Building2,
} from "lucide-react";
import { propertyService, userService } from "../services/portalService";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import PropertyCard from "../components/PropertyCard";
import { PropertyCardSkeleton } from "../components/LoadingSkeleton";
import { PROPERTY_TYPES } from "../utils/format";

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState(new Set());
  const [location, setLocation] = useState("");
  const [propertyType, setPropertyType] = useState("All");
  const [maxRent, setMaxRent] = useState("");

  const { isAuthenticated, user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await propertyService.browse({ limit: 6, sort: "newest" });
        if (active) setFeatured(res.properties || []);
      } catch {
        // Ignore on landing if DB not yet populated
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isAuthenticated && user?.role === "tenant") {
      userService
        .getSaved()
        .then((list) => setSavedIds(new Set(list.map((p) => p._id))))
        .catch(() => {});
    }
  }, [isAuthenticated, user]);

  const handleToggleSave = async (propertyId) => {
    if (!isAuthenticated) {
      toast.info("Sign in to save favourite properties.");
      navigate("/login");
      return;
    }
    try {
      const res = await userService.toggleSaved(propertyId);
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (res.saved) next.add(propertyId);
        else next.delete(propertyId);
        return next;
      });
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location.trim()) params.set("location", location.trim());
    if (propertyType !== "All") params.set("propertyType", propertyType);
    if (maxRent) params.set("maxRent", maxRent);
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-[#061022] via-[#0B1E3D] to-[#082B3B]">
        <div className="absolute -top-28 -right-28 h-96 w-96 rounded-full bg-teal-500/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1 text-xs font-semibold text-amber-300 mb-6">
              <Sparkles className="h-3.5 w-3.5" />
              Verified Residences • Curated Property Portal
            </div>

            <h1 className="font-display text-4xl sm:text-6xl font-bold text-white leading-[1.08] tracking-tight">
              Discover Signature{" "}
              <span className="gold-gradient-text">Rental Homes</span>{" "}
              Crafted for Modern Living
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              Aurelia Estates connects property owners, dedicated leasing agents, and verified
              tenants in one seamless, role-protected rental management platform.
            </p>
          </div>

          {/* Search Bar */}
          <form
            onSubmit={handleQuickSearch}
            className="mt-10 rounded-2xl glass-panel p-3 sm:p-4 shadow-2xl max-w-4xl teal-gold-border"
          >
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-2 relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-teal-400" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City, neighborhood, or area..."
                  className="w-full rounded-xl bg-[#071124]/90 border border-white/10 pl-10 pr-4 py-3 text-sm text-white placeholder-slate-400 focus:border-teal-400 focus:outline-none"
                />
              </div>

              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="rounded-xl bg-[#071124]/90 border border-white/10 px-3.5 py-3 text-sm text-white focus:border-teal-400 focus:outline-none"
              >
                <option value="All">All Property Types</option>
                {PROPERTY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>

              <div className="flex gap-2">
                <input
                  type="number"
                  min="0"
                  value={maxRent}
                  onChange={(e) => setMaxRent(e.target.value)}
                  placeholder="Max Rent"
                  className="w-full rounded-xl bg-[#071124]/90 border border-white/10 px-3.5 py-3 text-sm text-white placeholder-slate-400 focus:border-teal-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-teal-400 px-5 py-3 text-sm font-bold text-slate-950 hover:brightness-110 transition-all shadow-lg shadow-teal-500/20"
                >
                  <Search className="h-4 w-4" />
                  <span className="hidden sm:inline">Search</span>
                </button>
              </div>
            </div>
          </form>

          {/* Trust Pills */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl">
            <div className="flex items-center gap-3 rounded-xl bg-[#0A1830]/75 border border-white/10 p-3.5">
              <ShieldCheck className="h-5 w-5 text-teal-400 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-white">Admin-Verified Listings</p>
                <p className="text-xs text-slate-400">Every listing reviewed before going live</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-[#0A1830]/75 border border-white/10 p-3.5">
              <CalendarCheck className="h-5 w-5 text-amber-400 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-white">Instant Visit Scheduling</p>
                <p className="text-xs text-slate-400">Request & track property tours easily</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-[#0A1830]/75 border border-white/10 p-3.5">
              <KeyRound className="h-5 w-5 text-teal-400 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-white">Dedicated Leasing Agents</p>
                <p className="text-xs text-slate-400">Coordinated inquiries & handovers</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-400">
              Available Now
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
              Featured Approved Properties
            </h2>
          </div>
          <Link
            to="/properties"
            className="inline-flex items-center gap-2 text-sm font-semibold text-amber-300 hover:text-amber-200 transition-colors"
          >
            Explore All Rentals
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <PropertyCardSkeleton key={n} />
            ))}
          </div>
        ) : featured.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((prop) => (
              <PropertyCard
                key={prop._id}
                property={prop}
                isSaved={savedIds.has(prop._id)}
                onToggleSave={handleToggleSave}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-[#0B1A33] p-12 text-center">
            <Building2 className="h-10 w-10 text-teal-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-white">No Approved Listings Published Yet</h3>
            <p className="text-sm text-slate-400 mt-1 max-w-md mx-auto">
              Owners can submit rental listings with ImageKit photography, and Admins approve them to appear here.
            </p>
            <Link
              to="/register"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:brightness-110 transition-all"
            >
              Join as Owner or Tenant
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
