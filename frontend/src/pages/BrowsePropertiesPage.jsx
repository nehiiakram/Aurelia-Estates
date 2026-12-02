import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  X,
  MapPin,
  LayoutGrid,
  Map as MapIcon,
  ChevronLeft,
  ChevronRight,
  Building2,
} from "lucide-react";
import { propertyService, userService } from "../services/portalService";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import PropertyCard from "../components/PropertyCard";
import PropertyCompareModal from "../components/PropertyCompareModal";
import { PropertyCardSkeleton } from "../components/LoadingSkeleton";
import EmptyState from "../components/EmptyState";
import { PROPERTY_TYPES, formatCurrency } from "../utils/format";

export default function BrowsePropertiesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [savedIds, setSavedIds] = useState(new Set());
  const [compareItems, setCompareItems] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [viewMode, setViewMode] = useState("grid"); // grid | map
  const [selectedMapProp, setSelectedMapProp] = useState(null);

  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    location: searchParams.get("location") || "",
    propertyType: searchParams.get("propertyType") || "All",
    minRent: searchParams.get("minRent") || "",
    maxRent: searchParams.get("maxRent") || "",
    bedrooms: searchParams.get("bedrooms") || "All",
    sort: searchParams.get("sort") || "newest",
    page: Number(searchParams.get("page")) || 1,
  });

  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const fetchListings = useCallback(async (activeFilters) => {
    setLoading(true);
    try {
      const params = {
        page: activeFilters.page,
        limit: 9,
        sort: activeFilters.sort,
      };
      if (activeFilters.search.trim()) params.search = activeFilters.search.trim();
      if (activeFilters.location.trim()) params.location = activeFilters.location.trim();
      if (activeFilters.propertyType !== "All") params.propertyType = activeFilters.propertyType;
      if (activeFilters.minRent) params.minRent = activeFilters.minRent;
      if (activeFilters.maxRent) params.maxRent = activeFilters.maxRent;
      if (activeFilters.bedrooms !== "All") params.bedrooms = activeFilters.bedrooms;

      const data = await propertyService.browse(params);
      setProperties(data.properties || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
      setSelectedMapProp((prev) => prev || data.properties?.[0] || null);
    } catch (err) {
      toast.error(err.message || "Failed to load properties");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchListings(filters);
  }, [filters, fetchListings]);

  useEffect(() => {
    if (isAuthenticated) {
      userService
        .getSaved()
        .then((list) => setSavedIds(new Set(list.map((p) => p._id))))
        .catch(() => {});
    }
  }, [isAuthenticated]);

  const updateFilter = (key, value) => {
    const next = { ...filters, [key]: value, page: key === "page" ? value : 1 };
    setFilters(next);
    const params = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => {
      if (v && v !== "All" && !(k === "page" && v === 1)) params.set(k, String(v));
    });
    setSearchParams(params, { replace: true });
  };

  const resetFilters = () => {
    const clean = {
      search: "",
      location: "",
      propertyType: "All",
      minRent: "",
      maxRent: "",
      bedrooms: "All",
      sort: "newest",
      page: 1,
    };
    setFilters(clean);
    setSearchParams({}, { replace: true });
  };

  const handleToggleSave = async (propertyId) => {
    if (!isAuthenticated) {
      toast.info("Please sign in to save properties.");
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
      toast.success(res.saved ? "Saved to favourites" : "Removed from favourites");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleToggleCompare = (property) => {
    setCompareItems((prev) => {
      const exists = prev.some((p) => p._id === property._id);
      if (exists) return prev.filter((p) => p._id !== property._id);
      if (prev.length >= 3) {
        toast.info("You can compare up to 3 properties at a time.");
        return prev;
      }
      return [...prev, property];
    });
  };

  const activeMapLocation = selectedMapProp?.location || "Karachi";

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-400">
            Approved & Available Listings
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
            Explore Rental Properties
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Showing {properties.length} of {total} verified residences available for rent
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl bg-[#0B1A33] border border-white/10 p-1">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                viewMode === "grid"
                  ? "bg-teal-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode("map")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                viewMode === "map"
                  ? "bg-teal-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              Map View
            </button>
          </div>
        </div>
      </div>

      {/* Filters Panel */}
      <div className="rounded-2xl bg-[#0B1A33]/90 border border-white/10 p-5 mb-8 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <SlidersHorizontal className="h-4 w-4 text-teal-400" />
            Search & Filter
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-amber-300 transition-colors"
          >
            <X className="h-3.5 w-3.5" />
            Reset Filters
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => updateFilter("search", e.target.value)}
              placeholder="Search title or keywords..."
              className="w-full rounded-xl bg-[#071124] border border-white/10 pl-9 pr-3 py-2.5 text-sm text-white placeholder-slate-500 focus:border-teal-400 focus:outline-none"
            />
          </div>

          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-amber-400" />
            <input
              type="text"
              value={filters.location}
              onChange={(e) => updateFilter("location", e.target.value)}
              placeholder="Location..."
              className="w-full rounded-xl bg-[#071124] border border-white/10 pl-9 pr-3 py-2.5 text-sm text-white placeholder-slate-500 focus:border-teal-400 focus:outline-none"
            />
          </div>

          <select
            value={filters.propertyType}
            onChange={(e) => updateFilter("propertyType", e.target.value)}
            className="rounded-xl bg-[#071124] border border-white/10 px-3 py-2.5 text-sm text-white focus:border-teal-400 focus:outline-none"
          >
            <option value="All">All Types</option>
            {PROPERTY_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            value={filters.bedrooms}
            onChange={(e) => updateFilter("bedrooms", e.target.value)}
            className="rounded-xl bg-[#071124] border border-white/10 px-3 py-2.5 text-sm text-white focus:border-teal-400 focus:outline-none"
          >
            <option value="All">Any Beds</option>
            <option value="1">1 Bedroom</option>
            <option value="2">2 Bedrooms</option>
            <option value="3">3 Bedrooms</option>
            <option value="4">4+ Bedrooms</option>
          </select>

          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              value={filters.minRent}
              onChange={(e) => updateFilter("minRent", e.target.value)}
              placeholder="Min Rs."
              className="w-full rounded-xl bg-[#071124] border border-white/10 px-2.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-teal-400 focus:outline-none"
            />
            <input
              type="number"
              min="0"
              value={filters.maxRent}
              onChange={(e) => updateFilter("maxRent", e.target.value)}
              placeholder="Max Rs."
              className="w-full rounded-xl bg-[#071124] border border-white/10 px-2.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-teal-400 focus:outline-none"
            />
          </div>

          <select
            value={filters.sort}
            onChange={(e) => updateFilter("sort", e.target.value)}
            className="rounded-xl bg-[#071124] border border-white/10 px-3 py-2.5 text-sm text-white focus:border-teal-400 focus:outline-none"
          >
            <option value="newest">Sort: Newest</option>
            <option value="rent_asc">Rent: Low to High</option>
            <option value="rent_desc">Rent: High to Low</option>
          </select>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <PropertyCardSkeleton key={n} />
          ))}
        </div>
      ) : properties.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No matching properties found"
          description="Try broadening your rent range, location, or bedroom filters to discover available homes."
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:brightness-110 transition-all"
            >
              Clear All Filters
            </button>
          }
        />
      ) : viewMode === "map" ? (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2 space-y-3 max-h-[640px] overflow-y-auto pr-1">
            {properties.map((p) => (
              <div
                key={p._id}
                onClick={() => setSelectedMapProp(p)}
                className={`cursor-pointer rounded-2xl border p-3.5 transition-all flex gap-3.5 ${
                  selectedMapProp?._id === p._id
                    ? "bg-[#12294F] border-teal-400 shadow-lg"
                    : "bg-[#0B1A33] border-white/10 hover:border-white/25"
                }`}
              >
                <img
                  src={p.images?.[0]?.url}
                  alt={p.title}
                  className="h-20 w-24 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-white truncate">{p.title}</p>
                  <p className="text-xs text-slate-400 truncate mt-0.5">{p.location}</p>
                  <p className="text-sm font-bold text-amber-300 mt-1.5">
                    {formatCurrency(p.rent)} / mo
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/properties/${p._id}`);
                    }}
                    className="mt-1 text-xs font-semibold text-teal-300 hover:underline"
                  >
                    Open Listing →
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="lg:col-span-3 rounded-2xl overflow-hidden border border-white/15 bg-[#0B1A33] flex flex-col min-h-[500px]">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <MapPin className="h-4 w-4 text-amber-400" />
                <span>{selectedMapProp?.title} — {activeMapLocation}</span>
              </div>
              <span className="text-xs text-teal-300">Location Map Preview</span>
            </div>
            <iframe
              title="Property Location Map"
              className="w-full flex-1 min-h-[460px] border-0 grayscale-[20%] contrast-[1.05]"
              loading="lazy"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(activeMapLocation)}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
            />
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((prop) => (
              <PropertyCard
                key={prop._id}
                property={prop}
                isSaved={savedIds.has(prop._id)}
                onToggleSave={handleToggleSave}
                isCompared={compareItems.some((c) => c._id === prop._id)}
                onToggleCompare={handleToggleCompare}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={filters.page <= 1}
                onClick={() => updateFilter("page", filters.page - 1)}
                className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#0B1A33] px-3.5 py-2 text-sm text-slate-300 hover:border-teal-400 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </button>
              <span className="px-4 text-sm text-slate-300">
                Page <strong className="text-white">{filters.page}</strong> of{" "}
                <strong className="text-white">{totalPages}</strong>
              </span>
              <button
                type="button"
                disabled={filters.page >= totalPages}
                onClick={() => updateFilter("page", filters.page + 1)}
                className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#0B1A33] px-3.5 py-2 text-sm text-slate-300 hover:border-teal-400 disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}

      <PropertyCompareModal
        items={compareItems}
        open={compareOpen}
        onClose={() => setCompareOpen((v) => !v)}
        onRemove={(id) => setCompareItems((prev) => prev.filter((p) => p._id !== id))}
        onClear={() => {
          setCompareItems([]);
          setCompareOpen(false);
        }}
      />
    </div>
  );
}
