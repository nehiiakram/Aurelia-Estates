import { Link } from "react-router-dom";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getDashboardPathByRole } from "../utils/format";

export default function AccessDeniedPage() {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full rounded-2xl bg-[#0B1A33] border border-rose-500/30 p-8 text-center shadow-2xl animate-fade-up">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400 border border-rose-500/30">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="font-display text-3xl font-bold text-white">Access Denied</h1>
        <p className="mt-2 text-sm text-slate-300 leading-relaxed">
          Your current role{user?.role ? ` (${user.role})` : ""} does not have permission to view
          this section. All routes and API endpoints enforce strict role-based authorization.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to={isAuthenticated ? getDashboardPathByRole(user?.role) : "/properties"}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:brightness-110"
          >
            <ArrowLeft className="h-4 w-4" />
            {isAuthenticated ? "Return to My Dashboard" : "Browse Properties"}
          </Link>
        </div>
      </div>
    </div>
  );
}
