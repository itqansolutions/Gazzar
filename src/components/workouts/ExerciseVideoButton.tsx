"use client";

import React, { useState } from "react";
import { Play, X, ExternalLink } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

function toEmbed(url: string): string | null {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|shorts\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
  return m && m[1] ? `https://www.youtube.com/embed/${m[1]}?autoplay=1&rel=0` : null;
}

export default function ExerciseVideoButton({
  url,
  title,
  compact = false
}: {
  url?: string | null;
  title?: string;
  compact?: boolean;
}) {
  const { language, dir } = useLanguage();
  const isRtl = dir === "rtl" || language === "ar";
  const [open, setOpen] = useState(false);
  const clean = (url || "").trim();
  if (!clean) return null;
  const embed = toEmbed(clean);
  const isFile = /\.(mp4|webm|mov|m4v)(\?|$)/i.test(clean);
  const label = isRtl ? "شاهد الفيديو" : "Watch video";

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        className={`inline-flex items-center gap-1.5 rounded-xl bg-red-600/90 hover:bg-red-500 text-white font-bold shadow ${
          compact ? "px-2 py-1 text-[10px]" : "px-3 py-1.5 text-xs"
        }`}
        data-testid="exercise-video-btn"
      >
        <Play className={compact ? "w-3 h-3 fill-white" : "w-3.5 h-3.5 fill-white"} />
        <span>{label}</span>
      </button>
      {open && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-3 bg-black/85"
          onClick={() => setOpen(false)}
          dir={isRtl ? "rtl" : "ltr"}
        >
          <div
            className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-2xl p-3 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white truncate">{title || label}</h3>
              <button type="button" onClick={() => setOpen(false)} className="text-slate-400 hover:text-white" aria-label="Close">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="w-full aspect-video rounded-xl overflow-hidden bg-black flex items-center justify-center">
              {embed ? (
                <iframe
                  src={embed}
                  title={title || "video"}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : isFile ? (
                <video src={clean} controls playsInline autoPlay className="w-full h-full" />
              ) : (
                <a
                  href={clean}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-red-600 text-white font-bold text-xs inline-flex items-center gap-2"
                >
                  <span>{isRtl ? "افتح الفيديو" : "Open video"}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
