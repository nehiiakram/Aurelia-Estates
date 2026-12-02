import { useState, useEffect, useCallback } from "react";
import { UserPlus, Search, ShieldCheck, Ban, CheckCircle } from "lucide-react";
import DashboardLayout from "../../components/DashboardLayout";
import StatusBadge from "../../components/StatusBadge";
import ConfirmDialog from "../../components/ConfirmDialog";
import { PageLoader } from "../../components/LoadingSkeleton";
import { userService } from "../../services/portalService";
import { useToast } from "../../context/ToastContext";
import { useAuth } from "../../context/AuthContext";
import { ADMIN_NAV } from "./adminNav";
import { formatDate } from "../../utils/format";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState("");
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "owner",
  });
  const [creating, setCreating] = useState(false);
  const [statusTarget, setStatusTarget] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const { user: currentUser } = useAuth();
  const toast = useToast();

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const list = await userService.list({
        role: roleFilter || undefined,
        search: search.trim() || undefined,
      });
      setUsers(list);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [roleFilter, search, toast]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await userService.create(newUser);
      toast.success(`Created ${newUser.role} account for ${newUser.name}`);
      setCreateOpen(false);
      setNewUser({ name: "", email: "", phone: "", password: "", role: "owner" });
      loadUsers();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleRoleChange = async (userId, nextRole) => {
    try {
      await userService.update(userId, { role: nextRole });
      setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, role: nextRole } : u)));
      toast.success(`User role updated to ${nextRole}`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleConfirmStatus = async () => {
    if (!statusTarget) return;
    setUpdatingStatus(true);
    try {
      const nextActive = !statusTarget.isActive;
      await userService.toggleStatus(statusTarget._id, nextActive);
      setUsers((prev) =>
        prev.map((u) => (u._id === statusTarget._id ? { ...u, isActive: nextActive } : u))
      );
      toast.success(`User ${nextActive ? "activated" : "suspended"}`);
      setStatusTarget(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <DashboardLayout
      title="User & Role Management"
      subtitle="Create Owner, Agent, Tenant, or Admin accounts, update roles, and suspend or activate access."
      navItems={ADMIN_NAV}
      actions={
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-teal-400 px-4 py-2.5 text-sm font-bold text-slate-950 hover:brightness-110 transition-all"
        >
          <UserPlus className="h-4 w-4" />
          Create User
        </button>
      }
    >
      {/* Filters */}
      <div className="mb-6 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full rounded-xl bg-[#0B1A33] border border-white/10 pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-teal-400 focus:outline-none"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="rounded-xl bg-[#0B1A33] border border-white/10 px-4 py-2.5 text-sm text-white focus:border-teal-400 focus:outline-none"
        >
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="owner">Owner</option>
          <option value="agent">Agent</option>
          <option value="tenant">Tenant</option>
        </select>
      </div>

      {loading ? (
        <PageLoader label="Loading users..." />
      ) : (
        <div className="rounded-2xl bg-[#0B1A33] border border-white/10 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead className="bg-[#08152B] border-b border-white/10 text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Phone</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Joined</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-sm">
                {users.map((u) => {
                  const isSelf = u._id === currentUser?._id;
                  return (
                    <tr key={u._id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-teal-500 to-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center shrink-0">
                            {u.name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-white">{u.name}</p>
                            <p className="text-xs text-slate-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-300">{u.phone || "—"}</td>
                      <td className="px-5 py-4">
                        <select
                          disabled={isSelf}
                          value={u.role}
                          onChange={(e) => handleRoleChange(u._id, e.target.value)}
                          className="rounded-lg bg-[#071124] border border-white/15 px-2.5 py-1.5 text-xs font-semibold text-white focus:border-teal-400 focus:outline-none disabled:opacity-60"
                        >
                          <option value="tenant">tenant</option>
                          <option value="owner">owner</option>
                          <option value="agent">agent</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge label={u.isActive ? "Active" : "Suspended"} />
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-400">{formatDate(u.createdAt)}</td>
                      <td className="px-5 py-4 text-right">
                        {isSelf ? (
                          <span className="inline-flex items-center gap-1 text-xs text-amber-300">
                            <ShieldCheck className="h-3.5 w-3.5" /> Current Admin
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setStatusTarget(u)}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                              u.isActive
                                ? "border-rose-500/40 text-rose-300 hover:bg-rose-500/15"
                                : "border-teal-500/40 text-teal-300 hover:bg-teal-500/15"
                            }`}
                          >
                            {u.isActive ? (
                              <>
                                <Ban className="h-3.5 w-3.5" /> Suspend
                              </>
                            ) : (
                              <>
                                <CheckCircle className="h-3.5 w-3.5" /> Activate
                              </>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create User Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#0B1A33] border border-white/15 p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-white">Create Portal Account</h3>
            <form onSubmit={handleCreateUser} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={newUser.name}
                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                className="w-full rounded-xl bg-[#071124] border border-white/10 px-3.5 py-2.5 text-sm text-white"
              />
              <input
                type="email"
                required
                placeholder="Email Address"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                className="w-full rounded-xl bg-[#071124] border border-white/10 px-3.5 py-2.5 text-sm text-white"
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={newUser.phone}
                onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                className="w-full rounded-xl bg-[#071124] border border-white/10 px-3.5 py-2.5 text-sm text-white"
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Temporary Password (min 6 chars)"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                className="w-full rounded-xl bg-[#071124] border border-white/10 px-3.5 py-2.5 text-sm text-white"
              />
              <select
                value={newUser.role}
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                className="w-full rounded-xl bg-[#071124] border border-white/10 px-3.5 py-2.5 text-sm text-white"
              >
                <option value="owner">Property Owner</option>
                <option value="agent">Leasing Agent</option>
                <option value="tenant">Tenant</option>
                <option value="admin">Administrator</option>
              </select>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-xl px-4 py-2 text-sm text-slate-300 hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="rounded-xl bg-teal-500 px-4 py-2 text-sm font-bold text-slate-950"
                >
                  {creating ? "Creating..." : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Suspend/Activate Confirm */}
      <ConfirmDialog
        open={Boolean(statusTarget)}
        title={statusTarget?.isActive ? "Suspend User Account" : "Activate User Account"}
        description={
          statusTarget?.isActive
            ? `Are you sure you want to suspend ${statusTarget?.name}? They will be blocked from logging in and accessing protected APIs.`
            : `Re-activate ${statusTarget?.name}'s account so they can access the portal again?`
        }
        confirmLabel={statusTarget?.isActive ? "Suspend Account" : "Activate Account"}
        variant={statusTarget?.isActive ? "danger" : "teal"}
        loading={updatingStatus}
        onConfirm={handleConfirmStatus}
        onCancel={() => setStatusTarget(null)}
      />
    </DashboardLayout>
  );
}
