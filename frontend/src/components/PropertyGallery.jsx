import { useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X, ImageOff } from "lucide-react";

export default function PropertyGallery({ images = [], title = "Property" }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  if (!images.length) {
    return (
      <div className="aspect-[16/9] rounded-2xl bg-[#0B1A33] border border-white/10 flex flex-col items-center justify-center text-slate-400 gap-2">
        <ImageOff className="h-10 w-10 text-slate-500" />
        <p className="text-sm">No photos available for this property</p>
      </div>
    );
  }

  const current = images[activeIndex] || images[0];
  const prev = () => setActiveIndex((i) => (i - 1 + images.length) % images.length);
  const next = () => setActiveIndex((i) => (i + 1) % images.length);

  return (
    <>
      <div className="space-y-3">
        <div className="group relative aspect-[16/9] sm:aspect-[21/10] rounded-2xl overflow-hidden border border-white/10 bg-[#081428] shadow-2xl">
          <img
            src={current.url}
            alt={`${title} photo ${activeIndex + 1}`}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071124]/70 via-transparent to-transparent pointer-events-none" />

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={prev}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-slate-950/70 border border-white/15 text-white hover:bg-teal-500 hover:text-slate-950 transition-all"
                aria-label="Previous photo"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={next}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-slate-950/70 border border-white/15 text-white hover:bg-teal-500 hover:text-slate-950 transition-all"
                aria-label="Next photo"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
            <span className="rounded-full bg-slate-950/75 border border-white/15 px-3 py-1 text-xs font-medium text-slate-200">
              {activeIndex + 1} / {images.length}
            </span>
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/80 border border-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:border-teal-400/50 hover:text-teal-300 transition-colors"
            >
              <Expand className="h-3.5 w-3.5" />
              View Gallery
            </button>
          </div>
        </div>

        {images.length > 1 && (
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {images.map((img, idx) => (
              <button
                key={img.fileId || idx}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`relative h-16 w-24 shrink-0 rounded-xl overflow-hidden border-2 transition-all ${
                  idx === activeIndex
                    ? "border-teal-400 ring-2 ring-teal-400/30"
                    : "border-white/10 opacity-65 hover:opacity-100"
                }`}
              >
                <img src={img.url} alt={`Thumbnail ${idx + 1}`} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {lightboxOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-center p-4">
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-5 right-5 p-2.5 rounded-full bg-white/10 text-white hover:bg-rose-500 transition-colors"
            aria-label="Close gallery"
          >
            <X className="h-6 w-6" />
          </button>
          <div className="relative max-w-5xl w-full max-h-[82vh] flex items-center justify-center">
            <img
              src={current.url}
              alt={`${title} fullscreen ${activeIndex + 1}`}
              className="max-h-[80vh] max-w-full rounded-2xl object-contain shadow-2xl"
            />
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prev}
                  className="absolute left-2 sm:left-4 p-3 rounded-full bg-slate-900/80 text-white hover:bg-teal-500 hover:text-slate-950 transition-all"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={next}
                  className="absolute right-2 sm:right-4 p-3 rounded-full bg-slate-900/80 text-white hover:bg-teal-500 hover:text-slate-950 transition-all"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>
          <p className="mt-3 text-sm text-slate-300">
            {title} — Photo {activeIndex + 1} of {images.length}
          </p>
        </div>
      )}
    </>
  );
}
