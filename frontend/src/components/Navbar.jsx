import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Building2,
  Menu,
  X,
  LayoutDashboard,
  UserCircle2,
  LogOut,
  Heart,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getDashboardPathByRole } from "../utils/format";
import StatusBadge from "./StatusBadge";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate("/login");
  };

  const dashboardPath = getDashboardPathByRole(user?.role);

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors px-3 py-2 rounded-xl ${
      isActive
        ? "text-teal-300 bg-teal-500/10 border border-teal-400/20"
        : "text-slate-300 hover:text-white hover:bg-white/5"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#071124]/85 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 via-teal-500 to-amber-400 text-slate-950 shadow-lg shadow-teal-500/20 group-hover:scale-105 transition-transform">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display text-xl font-bold tracking-wide text-white">
                Aurelia <span className="gold-gradient-text">Estates</span>
              </span>
              <p className="text-[10px] uppercase tracking-[0.2em] text-teal-300/80 -mt-1">
                Rental Portal
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1.5">
            <NavLink to="/properties" className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5">
                <Search className="h-4 w-4" />
                Browse Properties
              </span>
            </NavLink>

            {isAuthenticated && (
              <>
                <NavLink to={dashboardPath} className={navLinkClass}>
                  <span className="inline-flex items-center gap-1.5">
                    <LayoutDashboard className="h-4 w-4" />
                    {user.role === "admin"
                      ? "Admin Console"
                      : user.role === "owner"
                      ? "Owner Studio"
                      : user.role === "agent"
                      ? "Agent Desk"
                      : "My Portal"}
                  </span>
                </NavLink>

                {user.role === "tenant" && (
                  <NavLink to="/tenant/saved" className={navLinkClass}>
                    <span className="inline-flex items-center gap-1.5">
                      <Heart className="h-4 w-4" />
                      Saved
                    </span>
                  </NavLink>
                )}

                <NavLink to="/profile" className={navLinkClass}>
                  <span className="inline-flex items-center gap-1.5">
                    <UserCircle2 className="h-4 w-4" />
                    Profile
                  </span>
                </NavLink>
              </>
            )}
          </nav>

          {/* Right Auth / User Actions */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2.5 rounded-full bg-[#0C1D3A] border border-white/10 pl-1.5 pr-3 py-1">
                  {user.profileImageUrl ? (
                    <img
                      src={user.profileImageUrl}
                      alt={user.name}
                      className="h-7 w-7 rounded-full object-cover border border-teal-400/40"
                    />
                  ) : (
                    <div className="h-7 w-7 rounded-full bg-gradient-to-br from-teal-500 to-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center">
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="text-xs font-semibold text-white max-w-[110px] truncate">
                    {user.name}
                  </span>
                  <StatusBadge label={user.role} />
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-300 hover:border-rose-400/40 hover:text-rose-300 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  to="/login"
                  className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-200 hover:text-white hover:bg-white/5 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-gradient-to-r from-teal-500 to-teal-400 px-4 py-2 text-sm font-bold text-slate-950 shadow-lg shadow-teal-500/20 hover:brightness-110 transition-all"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden p-2 rounded-xl border border-white/10 text-slate-200 hover:bg-white/5"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#08152B] px-4 py-4 space-y-2 animate-fade-up">
          <NavLink
            to="/properties"
            onClick={() => setMobileOpen(false)}
            className="block rounded-xl px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5"
          >
            Browse Properties
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink
                to={dashboardPath}
                onClick={() => setMobileOpen(false)}
                className="block rounded-xl px-3 py-2.5 text-sm font-medium text-teal-300 bg-teal-500/10"
              >
                Dashboard ({user.role})
              </NavLink>
              {user.role === "tenant" && (
                <NavLink
                  to="/tenant/saved"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5"
                >
                  Saved Properties
                </NavLink>
              )}
              <NavLink
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className="block rounded-xl px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5"
              >
                Profile Settings
              </NavLink>
              <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <ShieldCheck className="h-4 w-4 text-amber-400" />
                  <span>{user.name}</span>
                  <StatusBadge label={user.role} />
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-xs font-semibold text-rose-400 hover:underline"
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="text-center rounded-xl border border-white/15 py-2.5 text-sm font-semibold text-white"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="text-center rounded-xl bg-teal-500 py-2.5 text-sm font-bold text-slate-950"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
