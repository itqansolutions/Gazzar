"use client";

import React, { useEffect, useState } from "react";
import { X, Tag, MessageCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { OfferView, offerBadge, offerImageUrl, offerPricing, offerWaUrl } from "@/lib/offers";

interface OfferPopupProps {
  offers: OfferView[];
  whatsappNumber?: string;
  style?: string; // modal | banner | off
  hours?: number;
}

const KEY = "gx_offer_popup_v1";

function readState(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}

export default function OfferPopup({ offers, whatsappNumber = "", style = "modal", hours = 24 }: OfferPopupProps) {
  const { user, loading } = useAuth();
  const [offer, setOffer] = useState<OfferView | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (loading || user || style === "off") return;
    const candidates = offers.filter((o) => o.showPopup !== false);
    if (candidates.length === 0) return;
    const state = readState();
    const now = Date.now();
    const pick = candidates.find((o) => {
      const t = state[o.id];
      if (t === undefined) return true;
      if (t === -1) return false; // claimed
      return now - t > hours * 3600 * 1000;
    });
    if (!pick) return;
    const timer = setTimeout(() => {
      setOffer(pick);
      setOpen(true);
    }, 3000);
    return () => clearTimeout(timer);
  }, [offers, loading, user, style, hours]);

  const close = (claimed = false) => {
    if (offer) {
      const state = readState();
      state[offer.id] = claimed ? -1 : Date.now();
      try {
        localStorage.setItem(KEY, JSON.stringify(state));
      } catch {
        /* ignore */
      }
    }
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, offer]);

  if (!open || !offer) return null;

  const pricing = offerPricing(offer);
  const image = offerImageUrl(offer);
  const waUrl = offerWaUrl(offer, whatsappNumber);
  const cta = offer.ctaLabel?.trim() || "Claim on WhatsApp";

  const viewOffers = () => {
    close();
    document.querySelector("#offers")?.scrollIntoView({ behavior: "smooth" });
  };

  if (style === "banner") {
    return (
      <div className="fixed bottom-4 left-3 right-24 sm:right-28 z-[60] max-w-xl rounded-2xl bg-[#141724] border border-red-500/40 shadow-2xl p-3 flex items-center gap-3 animate-in slide-in-from-bottom-4 duration-300">
        <Tag className="w-5 h-5 text-red-500 shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="text-xs font-black text-white truncate">{offer.title}</div>
          <div className="text-[11px] text-slate-400">{offerBadge(offer)}</div>
        </div>
        <button onClick={viewOffers} className="px-3 py-2 rounded-lg bg-red-600 text-white text-xs font-bold min-h-[40px]">
          View
        </button>
        <button onClick={() => close()} aria-label="Close" className="p-2 text-slate-400">
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-300"
      onClick={() => close()}
      role="dialog"
      aria-modal="true"
      aria-label={offer.title}
    >
      <div
        className="relative w-full sm:max-w-md bg-[#141724] border border-red-500/30 rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-[0_20px_80px_rgba(0,0,0,0.6)] max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => close()}
          aria-label="Close"
          className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="relative h-44 bg-[#12141e]">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt={offer.title} className="absolute inset-0 w-full h-full object-cover" />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-red-700/60 to-[#12141e] flex items-center justify-center">
              <Tag className="w-12 h-12 text-red-300/70" />
            </div>
          )}
          <div className="absolute bottom-3 left-3">
            <span className="px-3 py-1 rounded-full text-xs font-black bg-red-600 text-white inline-flex items-center gap-1.5">
              <Tag className="w-3 h-3" />
              {offerBadge(offer)}
            </span>
          </div>
        </div>
        <div className="p-5 space-y-3">
          {offer.badgeText && (
            <div className="text-[10px] font-black uppercase tracking-wider text-red-400">{offer.badgeText}</div>
          )}
          <h3 className="text-xl font-black text-white">{offer.title}</h3>
          {pricing && (
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-white">
                {pricing.now.toLocaleString()} {pricing.currency}
              </span>
              {pricing.was > 0 && pricing.was !== pricing.now && (
                <span className="text-sm text-slate-400 line-through">{pricing.was.toLocaleString()}</span>
              )}
            </div>
          )}
          {offer.description && (
            <p
              className="text-xs text-slate-300 leading-relaxed whitespace-pre-line"
              style={{ display: "-webkit-box", WebkitLineClamp: 4, WebkitBoxOrient: "vertical", overflow: "hidden" }}
            >
              {offer.description}
            </p>
          )}
          <div className="flex flex-col gap-2 pt-1">
            <a
              href={waUrl}
              target={waUrl.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              onClick={() => close(true)}
              className="min-h-[48px] rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              {cta}
            </a>
            <button
              onClick={viewOffers}
              className="min-h-[44px] rounded-xl bg-white/[0.06] text-slate-200 font-bold text-xs border border-white/10"
            >
              View all offers
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
