import { Link } from "react-router-dom";
import { Building2, Shield, Sparkles } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#050D1D] text-slate-400">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-amber-400 text-slate-950">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-lg font-bold text-white">
                Aurelia <span className="gold-gradient-text">Estates</span>
              </p>
              <p className="text-xs text-slate-400">
                Curated Property Rental Management Portal
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs">
            <Link to="/properties" className="hover:text-teal-300 transition-colors">
              Browse Rentals
            </Link>
            <Link to="/login" className="hover:text-teal-300 transition-colors">
              Portal Sign In
            </Link>
            <Link to="/register" className="hover:text-teal-300 transition-colors">
              Create Account
            </Link>
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <Shield className="h-3.5 w-3.5 text-teal-400" />
              JWT & Role-Protected
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              ImageKit CDN Media
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
