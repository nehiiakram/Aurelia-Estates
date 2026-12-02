import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  CheckCircle2,
  Send,
  Calendar,
  Clock,
  Heart,
  Star,
  ArrowLeft,
  Phone,
  Mail,
  UserCheck,
} from "lucide-react";
import {
  propertyService,
  inquiryService,
  visitService,
  userService,
  reviewService,
} from "../services/portalService";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import PropertyGallery from "../components/PropertyGallery";
import StatusBadge from "../components/StatusBadge";
import { PageLoader } from "../components/LoadingSkeleton";
import { formatCurrency, formatDate } from "../utils/format";

export default function PropertyDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSaved, setIsSaved] = useState(false);

  // Inquiry state
  const [inquiryMsg, setInquiryMsg] = useState("");
  const [sendingInquiry, setSendingInquiry] = useState(false);

  // Visit request state
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("11:00 AM");
  const [visitMsg, setVisitMsg] = useState("");
  const [sendingVisit, setSendingVisit] = useState(false);
  const [minDate] = useState(() => new Date().toISOString().split("T")[0]);

  // Reviews
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setErrorMsg("");
      try {
        const [propData, revData] = await Promise.all([
          propertyService.getById(id),
          reviewService.getByProperty(id).catch(() => ({ reviews: [], avgRating: 0 })),
        ]);
        if (!active) return;
        setProperty(propData);
        setReviews(revData.reviews || []);
        setAvgRating(revData.avgRating || 0);
      } catch (err) {
        if (active) setErrorMsg(err.message || "Unable to load property details.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (isAuthenticated && property?._id) {
      userService
        .getSaved()
        .then((list) => setIsSaved(list.some((p) => p._id === property._id)))
        .catch(() => {});
    }
  }, [isAuthenticated, property]);

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      toast.info("Please sign in to save properties.");
      navigate("/login");
      return;
    }
    try {
      const res = await userService.toggleSaved(property._id);
      setIsSaved(res.saved);
      toast.success(res.saved ? "Saved to favourites" : "Removed from favourites");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSendInquiry = async (e) => {
    e.preventDefault();
    if (!inquiryMsg.trim()) return;
    setSendingInquiry(true);
    try {
      await inquiryService.create(property._id, inquiryMsg);
      toast.success("Inquiry sent! Track responses in your Tenant Portal.");
      setInquiryMsg("");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSendingInquiry(false);
    }
  };

  const handleRequestVisit = async (e) => {
    e.preventDefault();
    if (!preferredDate || !preferredTime) {
      toast.error("Please select your preferred visit date and time.");
      return;
    }
    setSendingVisit(true);
    try {
      await visitService.create({
        propertyId: property._id,
        preferredDate,
        preferredTime,
        message: visitMsg,
      });
      toast.success("Visit request submitted! Status is Pending review.");
      setPreferredDate("");
      setVisitMsg("");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSendingVisit(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      await reviewService.create({
        propertyId: property._id,
        rating,
        comment: reviewComment,
      });
      const updated = await reviewService.getByProperty(property._id);
      setReviews(updated.reviews || []);
      setAvgRating(updated.avgRating || 0);
      setReviewComment("");
      toast.success("Thank you! Your review has been published.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <PageLoader label="Loading residence details..." />;

  if (errorMsg || !property) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="rounded-2xl bg-[#0B1A33] border border-rose-500/30 p-8">
          <h2 className="text-2xl font-bold text-white">Listing Unavailable</h2>
          <p className="mt-2 text-sm text-slate-300">{errorMsg || "Property not found."}</p>
          <Link
            to="/properties"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-bold text-slate-950"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Listings
          </Link>
        </div>
      </div>
    );
  }

  const canTenantAct =
    user?.role === "tenant" &&
    property.status === "Approved" &&
    property.availability === "Available";

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/properties"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-teal-300 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Browse
        </Link>

        <div className="flex items-center gap-2.5">
          <StatusBadge label={property.status} />
          <StatusBadge label={property.availability} />
          <button
            type="button"
            onClick={handleToggleSave}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-all ${
              isSaved
                ? "bg-rose-500/20 border-rose-400/50 text-rose-300"
                : "bg-[#0B1A33] border-white/10 text-slate-200 hover:border-rose-400/40"
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${isSaved ? "fill-current" : ""}`} />
            {isSaved ? "Saved" : "Save"}
          </button>
        </div>
      </div>

      {/* Photo Gallery */}
      <PropertyGallery images={property.images} title={property.title} />

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Details Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl bg-[#0B1A33] border border-white/10 p-6 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <span className="inline-block rounded-lg bg-teal-500/15 border border-teal-400/30 px-2.5 py-0.5 text-xs font-semibold text-teal-300 mb-2">
                  {property.propertyType}
                </span>
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
                  {property.title}
                </h1>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-300">
                  <MapPin className="h-4 w-4 text-amber-400 shrink-0" />
                  {property.location}
                </p>
              </div>
              <div className="sm:text-right shrink-0">
                <p className="text-xs uppercase tracking-wider text-slate-400">Monthly Rent</p>
                <p className="text-3xl font-extrabold gold-gradient-text">
                  {formatCurrency(property.rent)}
                </p>
                <p className="text-xs text-slate-400">per month</p>
              </div>
            </div>

            {/* Key Specs */}
            <div className="grid grid-cols-3 gap-4 py-5 border-b border-white/10">
              <div className="rounded-xl bg-[#08152B] p-3.5 text-center border border-white/5">
                <BedDouble className="h-5 w-5 text-teal-400 mx-auto mb-1" />
                <p className="text-lg font-bold text-white">{property.bedrooms}</p>
                <p className="text-xs text-slate-400">Bedrooms</p>
              </div>
              <div className="rounded-xl bg-[#08152B] p-3.5 text-center border border-white/5">
                <Bath className="h-5 w-5 text-teal-400 mx-auto mb-1" />
                <p className="text-lg font-bold text-white">{property.bathrooms}</p>
                <p className="text-xs text-slate-400">Bathrooms</p>
              </div>
              <div className="rounded-xl bg-[#08152B] p-3.5 text-center border border-white/5">
                <Maximize2 className="h-5 w-5 text-amber-400 mx-auto mb-1" />
                <p className="text-lg font-bold text-white">{property.area}</p>
                <p className="text-xs text-slate-400">Sq. Ft.</p>
              </div>
            </div>

            {/* Description */}
            <div className="pt-5 space-y-3">
              <h2 className="text-lg font-bold text-white">About This Property</h2>
              <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                {property.description}
              </p>
            </div>

            {/* Amenities */}
            {property.amenities?.length > 0 && (
              <div className="pt-6 mt-6 border-t border-white/10">
                <h2 className="text-lg font-bold text-white mb-3">Amenities & Features</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {property.amenities.map((amenity) => (
                    <div
                      key={amenity}
                      className="flex items-center gap-2 rounded-xl bg-[#08152B] border border-white/5 px-3 py-2 text-sm text-slate-200"
                    >
                      <CheckCircle2 className="h-4 w-4 text-teal-400 shrink-0" />
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Location Map */}
          <div className="rounded-2xl bg-[#0B1A33] border border-white/10 overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <MapPin className="h-4 w-4 text-amber-400" />
                Neighborhood Map
              </h2>
              <span className="text-xs text-slate-400">{property.location}</span>
            </div>
            <iframe
              title="Property Map"
              className="w-full h-64 border-0"
              loading="lazy"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(property.location)}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
            />
          </div>

          {/* Tenant Reviews */}
          <div className="rounded-2xl bg-[#0B1A33] border border-white/10 p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white">Verified Tenant Reviews</h2>
                <p className="text-xs text-slate-400">
                  Tenants can leave a review after completing a scheduled visit
                </p>
              </div>
              {reviews.length > 0 && (
                <div className="flex items-center gap-1.5 rounded-xl bg-amber-500/15 border border-amber-400/30 px-3 py-1.5">
                  <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
                  <span className="text-sm font-bold text-amber-200">{avgRating}</span>
                  <span className="text-xs text-slate-400">({reviews.length})</span>
                </div>
              )}
            </div>

            {user?.role === "tenant" && (
              <form
                onSubmit={handleSubmitReview}
                className="rounded-xl bg-[#08152B] border border-white/10 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300">Rate your completed visit</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="p-0.5"
                      >
                        <Star
                          className={`h-4 w-4 ${
                            star <= rating ? "text-amber-400 fill-amber-400" : "text-slate-600"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your experience visiting this property..."
                  className="w-full rounded-xl bg-[#0B1A33] border border-white/10 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-teal-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
                >
                  {submittingReview ? "Publishing..." : "Submit Review"}
                </button>
              </form>
            )}

            {reviews.length === 0 ? (
              <p className="text-sm text-slate-400">No reviews yet for this residence.</p>
            ) : (
              <div className="space-y-3">
                {reviews.map((rev) => (
                  <div
                    key={rev._id}
                    className="rounded-xl bg-[#08152B] border border-white/5 p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-white">
                        {rev.tenant?.name || "Tenant"}
                      </span>
                      <div className="flex items-center gap-1 text-amber-400 text-xs font-bold">
                        <Star className="h-3.5 w-3.5 fill-current" />
                        {rev.rating}/5
                      </div>
                    </div>
                    <p className="text-sm text-slate-300">{rev.comment}</p>
                    <p className="text-[11px] text-slate-500">{formatDate(rev.createdAt)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Action Column */}
        <div className="space-y-6">
          {/* Contact Card */}
          <div className="rounded-2xl bg-[#0B1A33] border border-white/10 p-5 space-y-4 shadow-xl">
            <h3 className="text-sm font-bold uppercase tracking-wider text-teal-300">
              {property.assignedAgent ? "Assigned Leasing Agent" : "Property Owner"}
            </h3>
            {(() => {
              const contact = property.assignedAgent || property.owner;
              return (
                <div className="flex items-center gap-3">
                  {contact?.profileImageUrl ? (
                    <img
                      src={contact.profileImageUrl}
                      alt={contact.name}
                      className="h-12 w-12 rounded-full object-cover border border-teal-400/40"
                    />
                  ) : (
                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-teal-400 to-amber-400 text-slate-950 font-bold flex items-center justify-center">
                      {contact?.name?.charAt(0).toUpperCase() || "A"}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-bold text-white truncate flex items-center gap-1.5">
                      {contact?.name || "Verified Representative"}
                      <UserCheck className="h-4 w-4 text-teal-400 shrink-0" />
                    </p>
                    <p className="text-xs text-slate-400 flex items-center gap-1 truncate mt-0.5">
                      <Mail className="h-3 w-3" /> {contact?.email}
                    </p>
                    {contact?.phone && (
                      <p className="text-xs text-slate-300 flex items-center gap-1 mt-0.5">
                        <Phone className="h-3 w-3 text-amber-400" /> {contact.phone}
                      </p>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Visit Request Form */}
          <div className="rounded-2xl bg-gradient-to-b from-[#0E2346] to-[#0B1A33] border border-teal-400/25 p-5 shadow-xl">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Calendar className="h-5 w-5 text-teal-400" />
              Request a Property Visit
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Schedule an in-person tour with the owner or assigned leasing agent.
            </p>

            {canTenantAct ? (
              <form onSubmit={handleRequestVisit} className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    min={minDate}
                    required
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full rounded-xl bg-[#071124] border border-white/10 px-3 py-2.5 text-sm text-white focus:border-teal-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Preferred Time Slot
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <select
                      value={preferredTime}
                      onChange={(e) => setPreferredTime(e.target.value)}
                      className="w-full rounded-xl bg-[#071124] border border-white/10 pl-9 pr-3 py-2.5 text-sm text-white focus:border-teal-400 focus:outline-none"
                    >
                      <option>10:00 AM</option>
                      <option>11:00 AM</option>
                      <option>12:30 PM</option>
                      <option>02:00 PM</option>
                      <option>04:00 PM</option>
                      <option>05:30 PM</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Note (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={visitMsg}
                    onChange={(e) => setVisitMsg(e.target.value)}
                    placeholder="Any specific questions or move-in timeline..."
                    className="w-full rounded-xl bg-[#071124] border border-white/10 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-teal-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={sendingVisit}
                  className="w-full rounded-xl bg-gradient-to-r from-teal-500 to-teal-400 py-2.5 text-sm font-bold text-slate-950 hover:brightness-110 transition-all disabled:opacity-50"
                >
                  {sendingVisit ? "Submitting..." : "Submit Visit Request"}
                </button>
              </form>
            ) : !isAuthenticated ? (
              <div className="mt-4 rounded-xl bg-[#08152B] border border-white/10 p-4 text-center space-y-3">
                <p className="text-xs text-slate-300">
                  Sign in with a Tenant account to request a visit or send an inquiry.
                </p>
                <Link
                  to="/login"
                  className="inline-block w-full rounded-xl bg-teal-500 py-2 text-xs font-bold text-slate-950"
                >
                  Sign In as Tenant
                </Link>
              </div>
            ) : (
              <p className="mt-4 text-xs text-amber-300 bg-amber-500/10 border border-amber-400/20 rounded-xl p-3">
                {property.status !== "Approved" || property.availability !== "Available"
                  ? "Visit requests are disabled because this listing is currently not Approved & Available."
                  : "Only Tenant accounts can submit visit requests and inquiries."}
              </p>
            )}
          </div>

          {/* Inquiry Form */}
          {canTenantAct && (
            <div className="rounded-2xl bg-[#0B1A33] border border-white/10 p-5 shadow-xl">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Send className="h-4 w-4 text-amber-400" />
                Send an Inquiry
              </h3>
              <form onSubmit={handleSendInquiry} className="mt-3 space-y-3">
                <textarea
                  rows={3}
                  required
                  value={inquiryMsg}
                  onChange={(e) => setInquiryMsg(e.target.value)}
                  placeholder="Ask about lease terms, utilities, parking, or availability..."
                  className="w-full rounded-xl bg-[#071124] border border-white/10 px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sendingInquiry}
                  className="w-full rounded-xl bg-amber-500 hover:bg-amber-400 py-2.5 text-sm font-bold text-slate-950 transition-all disabled:opacity-50"
                >
                  {sendingInquiry ? "Sending..." : "Send Inquiry"}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
