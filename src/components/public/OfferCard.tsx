"use client";

import React, { useEffect, useState } from "react";
import { Tag, Clock, MessageCircle, Flame } from "lucide-react";
import {
  OfferView,
  formatCountdown,
  offerBadge,
  offerEndsAt,
  offerImageUrl,
  offerPricing,
  offerWaUrl
} from "@/lib/offers";

interface OfferCardProps {
  offer: OfferView;
  whatsappNumber: string;
  template?: string;
  /** Local preview image (admin form) overriding the stored one. */
  previewImage?: string | null;
  onClaim?: () => void;
}

function useCountdown(endDate: string) {
  const [text, setText] = useState("");
  useEffect(() => {
    const tick = () => setText(formatCountdown(offerEndsAt(endDate) - Date.now()));
    tick();
    const id = setInterval(tick, 60000);
    return () => clearInterval(id);
  }, [endDate]);
  return text;
}

function Price({ offer, big = false }: { offer: OfferView; big?: boolean }) {
  const p = offerPricing(offer);
  if (!p) return null;
  return (
    <div className="flex items-baseline gap-2 flex-wrap">
      <span className={`${big ? "text-3xl" : "text-xl"} font-black text-white`}>
        {p.now.toLocaleString()} <span className="text-xs font-bold">{p.currency}</span>
      </span>
      {p.was > 0 && p.was !== p.now && (
        <span className="text-sm font-semibold text-slate-400 line-through">
          {p.was.toLocaleString()} {p.currency}
        </span>
      )}
    </div>
  );
}

function Description({ text, lines = 3 }: { text: string; lines?: number }) {
  const [open, setOpen] = useState(false);
  const long = text.length > 140 || text.split("\n").length > 2;
  return (
    <div>
      <p
        className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line"
        style={
          open
            ? undefined
            : { display: "-webkit-box", WebkitLineClamp: lines, WebkitBoxOrient: "vertical", overflow: "hidden" }
        }
      >
        {text}
      </p>
      {long && (
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="mt-1 text-xs font-bold text-red-400 hover:text-red-300"
        >
          {open ? "Show less" : "Read more"}
        </button>
      )}
    </div>
  );
}

export default function OfferCard({ offer, whatsappNumber, template, previewImage, onClaim }: OfferCardProps) {
  const tpl = template || offer.template || "card";
  const countdown = useCountdown(offer.endDate);
  const image = previewImage || offerImageUrl(offer);
  const waUrl = offerWaUrl(offer, whatsappNumber);
  const cta = offer.ctaLabel?.trim() || "Claim on WhatsApp";
  const desc = offer.description || "";

  const Cta = (
    <a
      href={waUrl}
      target={waUrl.startsWith("http") ? "_blank" : undefined}
      rel="noopener noreferrer"
      onClick={onClaim}
      className="w-full sm:w-auto min-h-[44px] py-2.5 px-6 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-[0_4px_20px_rgba(220,38,38,0.4)] transition-all"
    >
      <MessageCircle className="w-4 h-4" />
      <span>{cta}</span>
    </a>
  );

  const Countdown = countdown ? (
    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300">
      <Clock className="w-3.5 h-3.5 text-red-400" />
      {countdown}
    </span>
  ) : null;

  const Badge = (
    <span className="px-3 py-1 rounded-full text-xs font-black bg-red-600 text-white inline-flex items-center gap-1.5 shadow-sm">
      <Tag className="w-3 h-3" />
      {offerBadge(offer)}
    </span>
  );

  const Kicker = offer.badgeText ? (
    <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-black/70 text-white backdrop-blur-md border border-white/10 inline-flex items-center gap-1">
      <Flame className="w-3 h-3 text-red-400" />
      {offer.badgeText}
    </span>
  ) : null;

  if (tpl === "spotlight") {
    return (
      <div className="relative rounded-3xl overflow-hidden border border-red-500/30 shadow-[0_12px_50px_rgba(220,38,38,0.25)] min-h-[340px] flex items-end bg-[#12141e]">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={offer.title} className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-red-900/60 via-[#141520] to-[#09090f]" />
        )}
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative z-10 p-6 sm:p-10 w-full grid gap-4 sm:grid-cols-[1fr_auto] items-end">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {Kicker}
              {Countdown}
            </div>
            <div className="text-5xl sm:text-7xl font-black text-white leading-none">
              {offer.discount ? (
                <>
                  {offer.discount}
                  <span className="text-red-500">% OFF</span>
                </>
              ) : (
                offerBadge(offer)
              )}
            </div>
            <h3 className="text-xl sm:text-3xl font-black text-white uppercase">{offer.title}</h3>
            <Price offer={offer} big />
            {desc && <Description text={desc} lines={2} />}
          </div>
          <div>{Cta}</div>
        </div>
      </div>
    );
  }

  if (tpl === "banner") {
    return (
      <div className="rounded-3xl overflow-hidden border border-red-500/30 bg-gradient-to-r from-[#1c1418] via-[#141520] to-[#0d0e14] shadow-[0_8px_30px_rgba(220,38,38,0.15)] flex flex-col md:flex-row">
        <div className="relative md:w-2/5 min-h-[200px] bg-[#12141e]">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt={offer.title} className="absolute inset-0 w-full h-full object-cover" />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-red-700/50 to-[#12141e] flex items-center justify-center">
              <Tag className="w-12 h-12 text-red-400/60" />
            </div>
          )}
          <div className="absolute top-3 left-3 flex gap-2">{Kicker}</div>
        </div>
        <div className="flex-1 p-6 sm:p-8 space-y-3 flex flex-col justify-center">
          <div className="flex flex-wrap items-center gap-3">
            {Badge}
            {Countdown}
          </div>
          <h3 className="text-2xl sm:text-3xl font-black text-white">{offer.title}</h3>
          {offer.package && <p className="text-xs font-bold text-red-400">Applies to: {offer.package.nameEn}</p>}
          <Price offer={offer} big />
          {desc && <Description text={desc} />}
          <div className="pt-2">{Cta}</div>
        </div>
      </div>
    );
  }

  // card
  return (
    <div className="rounded-3xl overflow-hidden border border-red-500/30 bg-gradient-to-br from-[#1c1418] via-[#141520] to-[#0d0e14] shadow-[0_8px_30px_rgba(220,38,38,0.15)] flex flex-col h-full">
      <div className="relative h-44 bg-[#12141e]">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={offer.title} className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-red-700/50 to-[#12141e] flex items-center justify-center">
            <Tag className="w-10 h-10 text-red-400/60" />
          </div>
        )}
        <div className="absolute top-3 left-3">{Kicker}</div>
        <div className="absolute top-3 right-3">{Badge}</div>
      </div>
      <div className="p-5 flex-1 flex flex-col gap-3">
        <h3 className="text-lg font-black text-white">{offer.title}</h3>
        {offer.package && <p className="text-xs font-bold text-red-400 -mt-2">Applies to: {offer.package.nameEn}</p>}
        <Price offer={offer} />
        {desc && <Description text={desc} />}
        <div className="mt-auto pt-3 border-t border-white/[0.08] flex items-center justify-between gap-3 flex-wrap">
          {Countdown}
          {Cta}
        </div>
      </div>
    </div>
  );
}
