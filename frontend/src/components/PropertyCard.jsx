import { Link } from "react-router-dom";
import { MapPin, BedDouble, Bath, Maximize2, Heart, Scale, ArrowUpRight } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { formatCurrency } from "../utils/format";

export default function PropertyCard({
  property,
  isSaved = false,
  onToggleSave,
  isCompared = false,
  onToggleCompare,
  showApprovalStatus = false,
}) {
  const coverImage =
    property.images?.[0]?.url ||
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80";

  return (
    <div className="group relative flex flex-col rounded-2xl bg-[#0C1D3A]/95 border border-white/10 overflow-hidden hover:border-teal-400/40 hover:-translate-y-1 transition-all duration-300 shadow-xl">
      <div className="relative h-56 overflow-hidden bg-[#071124]">
        <Link to={`/properties/${property._id}`} className="block h-full w-full">
          <img
            src={coverImage}
            alt={property.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
        <div className="absolute inset-0 bg-gradient-to-t from-[#071124]/90 via-[#071124]/20 to-transparent pointer-events-none" />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-[#071124]/85 backdrop-blur-md border border-white/15 px-2.5 py-0.5 text-xs font-semibold text-teal-300">
            {property.propertyType}
          </span>
          {showApprovalStatus && <StatusBadge label={property.status} />}
          <StatusBadge label={property.availability} />
        </div>

        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {onToggleCompare && (
            <button
              type="button"
              onClick={() => onToggleCompare(property)}
              className={`p-2 rounded-full backdrop-blur-md border transition-all ${
                isCompared
                  ? "bg-amber-400 text-slate-950 border-amber-300"
                  : "bg-slate-950/70 text-slate-200 border-white/15 hover:border-amber-400/50"
              }`}
              title={isCompared ? "Remove from comparison" : "Compare property"}
            >
              <Scale className="h-4 w-4" />
            </button>
          )}
          {onToggleSave && (
            <button
              type="button"
              onClick={() => onToggleSave(property._id)}
              className={`p-2 rounded-full backdrop-blur-md border transition-all ${
                isSaved
                  ? "bg-rose-500 text-white border-rose-400"
                  : "bg-slate-950/70 text-slate-200 border-white/15 hover:border-rose-400/50 hover:text-rose-300"
              }`}
              title={isSaved ? "Remove from saved" : "Save property"}
            >
              <Heart className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
            </button>
          )}
        </div>

        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between pointer-events-none">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-300">Monthly Rent</p>
            <p className="text-xl font-extrabold gold-gradient-text">
              {formatCurrency(property.rent)}
              <span className="text-xs font-medium text-slate-300"> / mo</span>
            </p>
          </div>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <Link
            to={`/properties/${property._id}`}
            className="text-lg font-bold text-white group-hover:text-teal-300 transition-colors line-clamp-1"
          >
            {property.title}
          </Link>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-400 line-clamp-1">
            <MapPin className="h-4 w-4 text-amber-400 shrink-0" />
            {property.location}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#08152B] border border-white/5 p-2.5 text-xs text-slate-300">
          <div className="flex items-center justify-center gap-1.5">
            <BedDouble className="h-4 w-4 text-teal-400" />
            <span>{property.bedrooms} Beds</span>
          </div>
          <div className="flex items-center justify-center gap-1.5 border-x border-white/10">
            <Bath className="h-4 w-4 text-teal-400" />
            <span>{property.bathrooms} Baths</span>
          </div>
          <div className="flex items-center justify-center gap-1.5">
            <Maximize2 className="h-3.5 w-3.5 text-amber-400" />
            <span>{property.area} sqft</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1 border-t border-white/10">
          <div className="text-xs text-slate-400 truncate max-w-[60%]">
            {property.assignedAgent
              ? `Agent: ${property.assignedAgent.name}`
              : property.owner?.name
              ? `Owner: ${property.owner.name}`
              : "Verified Listing"}
          </div>
          <Link
            to={`/properties/${property._id}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-teal-300 hover:text-amber-300 transition-colors"
          >
            View Details
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
