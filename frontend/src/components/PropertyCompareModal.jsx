import { X, Scale, Check } from "lucide-react";
import { Link } from "react-router-dom";
import { formatCurrency } from "../utils/format";

export default function PropertyCompareModal({ items = [], onRemove, onClear, open, onClose }) {
  if (!items.length) return null;

  return (
    <>
      {!open && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 glass-panel rounded-2xl px-5 py-3 shadow-2xl flex items-center gap-4 border border-amber-400/30 animate-fade-up">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-300">
            <Scale className="h-4 w-4" />
            <span>{items.length} selected to compare</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-gradient-to-r from-teal-500 to-teal-400 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:brightness-110 transition-all"
          >
            Compare Now
          </button>
          <button
            type="button"
            onClick={onClear}
            className="text-xs text-slate-400 hover:text-white transition-colors"
          >
            Clear
          </button>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-5xl rounded-2xl bg-[#0B1A33] border border-white/15 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <Scale className="h-5 w-5 text-amber-400" />
                <h3 className="text-lg font-bold text-white">Property Comparison</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-auto p-6">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr>
                    <th className="p-3 text-xs uppercase tracking-wider text-slate-400 w-36">Feature</th>
                    {items.map((prop) => (
                      <th key={prop._id} className="p-3 align-top">
                        <div className="rounded-xl overflow-hidden border border-white/10 bg-[#08152B] p-3">
                          <img
                            src={prop.images?.[0]?.url}
                            alt={prop.title}
                            className="h-32 w-full object-cover rounded-lg mb-2"
                          />
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              to={`/properties/${prop._id}`}
                              onClick={onClose}
                              className="text-sm font-bold text-white hover:text-teal-300 line-clamp-1"
                            >
                              {prop.title}
                            </Link>
                            <button
                              type="button"
                              onClick={() => onRemove(prop._id)}
                              className="text-slate-400 hover:text-rose-400"
                              title="Remove"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-sm">
                  <tr>
                    <td className="p-3 text-slate-400 font-medium">Monthly Rent</td>
                    {items.map((p) => (
                      <td key={p._id} className="p-3 font-bold text-amber-300">
                        {formatCurrency(p.rent)} / mo
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 text-slate-400 font-medium">Location</td>
                    {items.map((p) => (
                      <td key={p._id} className="p-3 text-slate-200">{p.location}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 text-slate-400 font-medium">Type</td>
                    {items.map((p) => (
                      <td key={p._id} className="p-3 text-teal-300">{p.propertyType}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 text-slate-400 font-medium">Bedrooms / Baths</td>
                    {items.map((p) => (
                      <td key={p._id} className="p-3 text-slate-200">
                        {p.bedrooms} Beds • {p.bathrooms} Baths
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 text-slate-400 font-medium">Area</td>
                    {items.map((p) => (
                      <td key={p._id} className="p-3 text-slate-200">{p.area} sq ft</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 text-slate-400 font-medium">Amenities</td>
                    {items.map((p) => (
                      <td key={p._id} className="p-3 text-xs text-slate-300">
                        <div className="flex flex-wrap gap-1">
                          {(p.amenities || []).slice(0, 5).map((a) => (
                            <span
                              key={a}
                              className="inline-flex items-center gap-1 rounded-md bg-teal-500/10 border border-teal-400/20 px-2 py-0.5 text-teal-200"
                            >
                              <Check className="h-3 w-3" /> {a}
                            </span>
                          ))}
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
