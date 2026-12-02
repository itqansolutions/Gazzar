"use client";

import React, { useEffect, useState, useCallback } from "react";
import { X, ChevronLeft, ChevronRight, Camera } from "lucide-react";

export interface GalleryPhoto {
  id: string;
  imageUrl: string;
  caption?: string | null;
  category?: string | null;
}

export default function GallerySection({ photos }: { photos: GalleryPhoto[] }) {
  const [active, setActive] = useState<number | null>(null);
  const [filter, setFilter] = useState("all");

  const categories = Array.from(new Set(photos.map((p) => p.category).filter(Boolean))) as string[];
  const shown = filter === "all" ? photos : photos.filter((p) => p.category === filter);

  const step = useCallback(
    (d: number) => setActive((i) => (i === null ? i : (i + d + shown.length) % shown.length)),
    [shown.length]
  );

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, step]);

  if (photos.length === 0) return null;
  const current = active !== null ? shown[active] : null;

  return (
    <section id="gallery" className="py-16 lg:py-24 bg-[#0b0c13] text-white border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.05] border border-white/[0.08] text-red-400 text-xs font-bold uppercase tracking-wider mb-3">
            <Camera className="w-3.5 h-3.5" />
            <span>Gallery</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight">Moments From The Academy</h2>
        </div>

        {categories.length > 1 && (
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {["all", ...categories].map((c) => (
              <button
                key={c}
                onClick={() => setFilter(c)}
                className={`px-4 py-2 rounded-full text-xs font-bold capitalize min-h-[40px] border ${
                  filter === c
                    ? "bg-red-600 text-white border-red-600"
                    : "bg-white/[0.05] text-slate-300 border-white/[0.08]"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4">
          {shown.map((p, i) => (
            <button
              key={p.id}
              onClick={() => setActive(i)}
              className="group relative aspect-square rounded-2xl overflow-hidden border border-white/[0.08] bg-[#12141e]"
              aria-label={p.caption || "Open photo"}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.imageUrl}
                alt={p.caption || "GX Academy"}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </button>
          ))}
        </div>
      </div>

      {current && (
        <div
          className="fixed inset-0 z-[80] bg-black/90 flex items-center justify-center p-3"
          onClick={() => setActive(null)}
          role="dialog"
          aria-modal="true"
        >
          <button
            onClick={() => setActive(null)}
            aria-label="Close"
            className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/10 flex items-center justify-center"
          >
            <X className="w-6 h-6" />
          </button>
          {shown.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); step(-1); }}
                aria-label="Previous"
                className="absolute left-2 sm:left-6 w-11 h-11 rounded-full bg-white/10 flex items-center justify-center"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); step(1); }}
                aria-label="Next"
                className="absolute right-2 sm:right-6 w-11 h-11 rounded-full bg-white/10 flex items-center justify-center"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}
          <figure className="max-w-5xl max-h-[88vh] flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={current.imageUrl} alt={current.caption || "GX Academy"} className="max-h-[78vh] max-w-full rounded-xl object-contain" />
            {current.caption && <figcaption className="mt-3 text-sm text-slate-200 text-center">{current.caption}</figcaption>}
          </figure>
        </div>
      )}
    </section>
  );
}
