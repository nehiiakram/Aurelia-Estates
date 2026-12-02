import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Save, Check } from "lucide-react";
import DashboardLayout from "../../components/DashboardLayout";
import ImageUploader from "../../components/ImageUploader";
import { PageLoader } from "../../components/LoadingSkeleton";
import { propertyService } from "../../services/portalService";
import { useToast } from "../../context/ToastContext";
import { OWNER_NAV } from "./ownerNav";
import { PROPERTY_TYPES, COMMON_AMENITIES } from "../../utils/format";

export default function OwnerPropertyFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    propertyType: "Apartment",
    rent: "",
    location: "",
    bedrooms: "2",
    bathrooms: "2",
    area: "",
    amenities: [],
    images: [],
  });

  useEffect(() => {
    if (!isEdit) return;
    propertyService
      .getById(id)
      .then((p) => {
        setForm({
          title: p.title || "",
          description: p.description || "",
          propertyType: p.propertyType || "Apartment",
          rent: String(p.rent ?? ""),
          location: p.location || "",
          bedrooms: String(p.bedrooms ?? 1),
          bathrooms: String(p.bathrooms ?? 1),
          area: String(p.area ?? ""),
          amenities: p.amenities || [],
          images: p.images || [],
        });
      })
      .catch((err) => {
        toast.error(err.message);
        navigate("/owner");
      })
      .finally(() => setLoading(false));
  }, [id, isEdit, navigate, toast]);

  const toggleAmenity = (amenity) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.images.length === 0) {
      toast.error("Please upload at least one property photo using ImageKit.");
      return;
    }
    if (Number(form.rent) <= 0 || Number(form.area) <= 0) {
      toast.error("Rent and Area must be positive numbers.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        rent: Number(form.rent),
        bedrooms: Number(form.bedrooms),
        bathrooms: Number(form.bathrooms),
        area: Number(form.area),
      };

      if (isEdit) {
        await propertyService.update(id, { ...payload, resubmit: true });
        toast.success("Listing updated successfully!");
      } else {
        await propertyService.create(payload);
        toast.success("Listing submitted! Status is Pending Admin approval.");
      }
      navigate("/owner");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title={isEdit ? "Edit Property Listing" : "Publish New Property Listing"}
      subtitle="Upload verified photos via ImageKit and submit complete rental specifications for Admin approval."
      navItems={OWNER_NAV}
      actions={
        <Link
          to="/owner"
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-4 py-2 text-sm text-slate-200 hover:bg-white/5"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Listings
        </Link>
      }
    >
      {loading ? (
        <PageLoader label="Loading listing details..." />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-[#0B1A33] border border-white/10 p-6 sm:p-8 shadow-2xl space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Listing Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., Luxury Sea-View 3BR Apartment in Clifton"
                className="w-full rounded-xl bg-[#071124] border border-white/10 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-teal-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Property Type *
              </label>
              <select
                value={form.propertyType}
                onChange={(e) => setForm({ ...form, propertyType: e.target.value })}
                className="w-full rounded-xl bg-[#071124] border border-white/10 px-4 py-3 text-sm text-white focus:border-teal-400 focus:outline-none"
              >
                {PROPERTY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Location / Address *
              </label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g., DHA Phase 6, Lahore"
                className="w-full rounded-xl bg-[#071124] border border-white/10 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-teal-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Monthly Rent (Rs.) *
              </label>
              <input
                type="number"
                required
                min="1"
                value={form.rent}
                onChange={(e) => setForm({ ...form, rent: e.target.value })}
                placeholder="45000"
                className="w-full rounded-xl bg-[#071124] border border-white/10 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-teal-400 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                  Beds *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={form.bedrooms}
                  onChange={(e) => setForm({ ...form, bedrooms: e.target.value })}
                  className="w-full rounded-xl bg-[#071124] border border-white/10 px-3 py-3 text-sm text-white focus:border-teal-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                  Baths *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={form.bathrooms}
                  onChange={(e) => setForm({ ...form, bathrooms: e.target.value })}
                  className="w-full rounded-xl bg-[#071124] border border-white/10 px-3 py-3 text-sm text-white focus:border-teal-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                  Area (sqft) *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={form.area}
                  onChange={(e) => setForm({ ...form, area: e.target.value })}
                  placeholder="1450"
                  className="w-full rounded-xl bg-[#071124] border border-white/10 px-3 py-3 text-sm text-white placeholder-slate-500 focus:border-teal-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Property Description *
              </label>
              <textarea
                rows={4}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe natural light, floor plan, neighborhood highlights, lease terms..."
                className="w-full rounded-xl bg-[#071124] border border-white/10 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-teal-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Amenities */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2.5">
              Amenities
            </label>
            <div className="flex flex-wrap gap-2">
              {COMMON_AMENITIES.map((amenity) => {
                const selected = form.amenities.includes(amenity);
                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => toggleAmenity(amenity)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-all ${
                      selected
                        ? "bg-teal-500/20 border-teal-400 text-teal-200"
                        : "bg-[#071124] border-white/10 text-slate-400 hover:border-white/25"
                    }`}
                  >
                    {selected && <Check className="h-3.5 w-3.5 text-teal-400" />}
                    {amenity}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ImageKit Uploader */}
          <ImageUploader
            images={form.images}
            onChange={(imgs) => setForm((prev) => ({ ...prev, images: imgs }))}
            multiple
            maxImages={8}
            label="Property Photo Gallery (Required ImageKit Upload) *"
          />

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
            <Link
              to="/owner"
              className="rounded-xl px-5 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/5"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-teal-400 px-6 py-2.5 text-sm font-bold text-slate-950 hover:brightness-110 transition-all disabled:opacity-50 shadow-lg shadow-teal-500/20"
            >
              <Save className="h-4 w-4" />
              {submitting
                ? "Submitting..."
                : isEdit
                ? "Save Listing Changes"
                : "Submit for Admin Approval"}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}
