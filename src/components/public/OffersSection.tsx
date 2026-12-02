"use client";

import React from "react";
import { Flame } from "lucide-react";
import OfferCard from "./OfferCard";
import { OfferView } from "@/lib/offers";

interface OffersSectionProps {
  initialOffers?: OfferView[];
  whatsappNumber?: string;
}

export default function OffersSection({ initialOffers, whatsappNumber = "" }: OffersSectionProps) {
  const offers = initialOffers || [];
  if (offers.length === 0) return null;

  return (
    <section id="offers" className="py-16 lg:py-20 bg-[#09090f] text-white border-t border-white/[0.06] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-600/15 border border-red-500/30 text-red-400 text-xs font-bold uppercase tracking-wider mb-3">
            <Flame className="w-3.5 h-3.5 text-red-500" />
            <span>Limited Time Offers</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight">Special Academy Promotions</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {offers.map((offer) => {
            const wide = (offer.template || "card") !== "card" || offers.length === 1;
            return (
              <div key={offer.id} className={wide ? "md:col-span-2" : ""}>
                <OfferCard offer={offer} whatsappNumber={whatsappNumber} />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
