import { NavLink } from "react-router-dom";
import StatusBadge from "./StatusBadge";
import { useAuth } from "../context/AuthContext";

export default function DashboardLayout({ title, subtitle, navItems = [], actions, children }) {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Banner */}
      <div className="mb-8 rounded-2xl bg-gradient-to-r from-[#0C1D3A] via-[#10264C] to-[#0A2538] border border-white/10 p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <StatusBadge label={user?.role} />
              <span className="text-xs text-slate-400">Welcome back, {user?.name}</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              {title}
            </h1>
            {subtitle && <p className="mt-1 text-sm text-slate-300">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
        </div>

        {/* Role Sub-Navigation */}
        {navItems.length > 0 && (
          <nav className="mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
                      isActive
                        ? "bg-gradient-to-r from-teal-500 to-teal-400 text-slate-950 shadow-lg shadow-teal-500/20"
                        : "bg-[#081428]/70 text-slate-300 border border-white/10 hover:border-teal-400/40 hover:text-white"
                    }`
                  }
                >
                  {Icon && <Icon className="h-4 w-4" />}
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        )}
      </div>

      {/* Dashboard Body */}
      <div className="animate-fade-up">{children}</div>
    </div>
  );
}
