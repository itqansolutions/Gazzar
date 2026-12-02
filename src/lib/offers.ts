export type OfferTemplate = "card" | "banner" | "spotlight";

export interface OfferView {
  id: string;
  title: string;
  description?: string | null;
  discount?: number | null;
  promoPrice?: number | null;
  startDate: string;
  endDate: string;
  badgeText?: string | null;
  ctaLabel?: string | null;
  ctaPrefill?: string | null;
  template?: string | null;
  showPopup?: boolean;
  priority?: number;
  imageUpdatedAt?: string | null;
  package?: { id: string; nameEn: string; price: number; currency: string } | null;
}

const DAY = 24 * 60 * 60 * 1000;

/** The admin picks a date, so the offer runs through the end of that day. */
export function offerEndsAt(endDate: string): number {
  const t = new Date(endDate).getTime();
  const isMidnight = t % DAY === 0;
  return isMidnight ? t + DAY - 1 : t;
}

export function offerImageUrl(o: Pick<OfferView, "id" | "imageUpdatedAt">): string | null {
  return o.imageUpdatedAt
    ? `/api/public/offers/${o.id}/image?v=${new Date(o.imageUpdatedAt).getTime()}`
    : null;
}

export function offerPricing(o: OfferView): { now: number; was: number; currency: string } | null {
  const pkg = o.package;
  if (o.promoPrice != null && o.promoPrice > 0) {
    return { now: o.promoPrice, was: pkg?.price ?? 0, currency: pkg?.currency || "EGP" };
  }
  if (o.discount && pkg?.price) {
    return {
      now: Math.round(pkg.price * (1 - o.discount / 100)),
      was: pkg.price,
      currency: pkg.currency || "EGP"
    };
  }
  return null;
}

export function offerBadge(o: OfferView): string {
  if (o.discount) return `${o.discount}% OFF`;
  if (o.promoPrice) return `Now ${o.promoPrice} EGP`;
  return "Special Offer";
}

export function offerWaUrl(o: OfferView, whatsappNumber: string): string {
  const clean = (whatsappNumber || "").replace(/[^0-9]/g, "");
  const text = o.ctaPrefill?.trim() || `Hello GX Fitness Academy, I want to claim the "${o.title}" offer!`;
  return clean ? `https://wa.me/${clean}?text=${encodeURIComponent(text)}` : "#contact";
}

export function formatCountdown(ms: number): string {
  if (ms <= 0) return "Ended";
  const d = Math.floor(ms / DAY);
  const h = Math.floor((ms % DAY) / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  if (d > 0) return `${d}d ${h}h left`;
  if (h > 0) return `${h}h ${m}m left`;
  return `${m}m left`;
}
