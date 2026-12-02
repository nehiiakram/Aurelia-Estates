import { useState } from "react";
import { Save, Shield } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { userService } from "../services/portalService";
import ImageUploader from "../components/ImageUploader";
import StatusBadge from "../components/StatusBadge";

export default function ProfilePage() {
  const { user, updateUserState } = useAuth();
  const toast = useToast();

  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [avatarImages, setAvatarImages] = useState(
    user?.profileImageUrl
      ? [{ url: user.profileImageUrl, fileId: user.profileImageFileId || "existing" }]
      : []
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const avatar = avatarImages[0] || { url: "", fileId: "" };
      const res = await userService.update(user._id, {
        name,
        phone,
        profileImageUrl: avatar.url,
        profileImageFileId: avatar.fileId,
      });
      updateUserState(res.user);
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
      <div className="rounded-2xl bg-[#0B1A33] border border-white/10 p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center gap-4">
            {avatarImages[0]?.url ? (
              <img
                src={avatarImages[0].url}
                alt={user?.name}
                className="h-16 w-16 rounded-2xl object-cover border-2 border-teal-400/50"
              />
            ) : (
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-teal-400 to-amber-400 text-slate-950 font-bold text-2xl flex items-center justify-center">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="font-display text-2xl font-bold text-white">{user?.name}</h1>
              <p className="text-sm text-slate-400">{user?.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge label={user?.role} />
            <StatusBadge label={user?.isActive ? "Active" : "Suspended"} />
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl bg-[#071124] border border-white/10 px-4 py-2.5 text-sm text-white focus:border-teal-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+92 300 0000000"
                className="w-full rounded-xl bg-[#071124] border border-white/10 px-4 py-2.5 text-sm text-white focus:border-teal-400 focus:outline-none"
              />
            </div>
          </div>

          <ImageUploader
            label="Profile Picture (ImageKit Upload)"
            images={avatarImages}
            onChange={setAvatarImages}
            multiple={false}
            maxImages={1}
            folder="/property-portal/avatars"
          />

          <div className="flex items-center justify-between pt-3 border-t border-white/10">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <Shield className="h-3.5 w-3.5 text-teal-400" />
              Role permissions are managed by Admin
            </span>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-teal-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:brightness-110 transition-all disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
