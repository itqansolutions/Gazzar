"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import OfferCard from "@/components/public/OfferCard";
import { OfferView } from "@/lib/offers";
import {
  Tag,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  Clock,
  ArrowLeft,
  X
} from "lucide-react";

interface PublicOfferItem {
  id: string;
  packageId?: string | null;
  package?: { id: string; nameEn: string; price: number; currency: string } | null;
  title: string;
  description?: string | null;
  discount?: number | null;
  promoPrice?: number | null;
  startDate: string;
  endDate: string;
  isActive: boolean;
  badgeText?: string | null;
  ctaLabel?: string | null;
  ctaPrefill?: string | null;
  template?: string;
  showPopup?: boolean;
  priority?: number;
  imageUpdatedAt?: string | null;
}

interface PackageOption {
  id: string;
  nameEn: string;
  price: number;
  currency?: string;
}

const TEMPLATES = [
  { id: "card", label: "Cards", hint: "Several offers in a grid" },
  { id: "banner", label: "Wide banner", hint: "One main offer, image on the side" },
  { id: "spotlight", label: "Spotlight", hint: "Big campaign, image behind" }
];

async function fileToDataUrl(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.85);
}

export default function AdminOffersPage() {
  const [offers, setOffers] = useState<PublicOfferItem[]>([]);
  const [packages, setPackages] = useState<PackageOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState<PublicOfferItem | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    packageId: "",
    description: "",
    discount: "",
    promoPrice: "",
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    isActive: true,
    badgeText: "",
    ctaLabel: "",
    ctaPrefill: "",
    template: "card",
    showPopup: true,
    priority: "0"
  });
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [popupStyle, setPopupStyle] = useState("modal");
  const [popupHours, setPopupHours] = useState("24");
  const [settingsSaved, setSettingsSaved] = useState(false);

  useEffect(() => {
    fetch("/api/admin-public/settings")
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) {
          if (res.data.offer_popup_style) setPopupStyle(res.data.offer_popup_style);
          if (res.data.offer_popup_hours) setPopupHours(String(res.data.offer_popup_hours));
        }
      })
      .catch(() => {});
  }, []);

  const savePopupSettings = async () => {
    await fetch("/api/admin-public/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ offer_popup_style: popupStyle, offer_popup_hours: popupHours || "24" })
    });
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2500);
  };

  const loadData = () => {
    setLoading(true);
    Promise.all([
      fetch("/api/admin-public/offers").then((r) => r.json()),
      fetch("/api/admin-public/packages").then((r) => r.json())
    ])
      .then(([offersRes, pkgsRes]) => {
        if (offersRes.success && offersRes.data) setOffers(offersRes.data);
        if (pkgsRes.success && pkgsRes.data) setPackages(pkgsRes.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddModal = () => {
    setEditingOffer(null);
    setFormData({
      title: "",
      packageId: packages[0]?.id || "",
      description: "Limited season promotional registration discount.",
      discount: "15",
      promoPrice: "",
      startDate: new Date().toISOString().split("T")[0],
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      isActive: true,
      badgeText: "",
      ctaLabel: "",
      ctaPrefill: "",
      template: "card",
      showPopup: true,
      priority: "0"
    });
    setPendingImage(null);
    setRemoveImage(false);
    setIsModalOpen(true);
  };

  const openEditModal = (o: PublicOfferItem) => {
    setEditingOffer(o);
    setFormData({
      title: o.title,
      packageId: o.packageId || "",
      description: o.description || "",
      discount: o.discount ? String(o.discount) : "",
      promoPrice: o.promoPrice ? String(o.promoPrice) : "",
      startDate: o.startDate.split("T")[0],
      endDate: o.endDate.split("T")[0],
      isActive: o.isActive,
      badgeText: o.badgeText || "",
      ctaLabel: o.ctaLabel || "",
      ctaPrefill: o.ctaPrefill || "",
      template: o.template || "card",
      showPopup: o.showPopup !== false,
      priority: String(o.priority ?? 0)
    });
    setPendingImage(null);
    setRemoveImage(false);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: formData.title,
      packageId: formData.packageId || null,
      description: formData.description || null,
      discount: formData.discount ? Number(formData.discount) : null,
      promoPrice: formData.promoPrice ? Number(formData.promoPrice) : null,
      startDate: new Date(formData.startDate).toISOString(),
      endDate: new Date(formData.endDate).toISOString(),
      isActive: formData.isActive,
      badgeText: formData.badgeText || null,
      ctaLabel: formData.ctaLabel || null,
      ctaPrefill: formData.ctaPrefill || null,
      template: formData.template,
      showPopup: formData.showPopup,
      priority: Number(formData.priority) || 0
    };

    try {
      let offerId = editingOffer?.id;
      if (editingOffer) {
        await fetch(`/api/admin-public/offers/${editingOffer.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      } else {
        const res = await fetch("/api/admin-public/offers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const json = await res.json();
        offerId = json?.data?.id;
      }
      if (offerId && pendingImage) {
        await fetch(`/api/admin-public/offers/${offerId}/image`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ dataUrl: pendingImage })
        });
      } else if (offerId && removeImage) {
        await fetch(`/api/admin-public/offers/${offerId}/image`, { method: "DELETE" });
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      console.error("Save error:", err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this promotional offer?")) return;
    try {
      await fetch(`/api/admin-public/offers/${id}`, { method: "DELETE" });
      loadData();
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const previewPkg = packages.find((p) => p.id === formData.packageId);
  const previewOffer: OfferView = {
    id: editingOffer?.id || "preview",
    title: formData.title || "Offer title",
    description: formData.description,
    discount: formData.discount ? Number(formData.discount) : null,
    promoPrice: formData.promoPrice ? Number(formData.promoPrice) : null,
    startDate: formData.startDate,
    endDate: formData.endDate,
    badgeText: formData.badgeText,
    ctaLabel: formData.ctaLabel,
    template: formData.template,
    imageUpdatedAt: removeImage ? null : editingOffer?.imageUpdatedAt || null,
    package: previewPkg
      ? { id: previewPkg.id, nameEn: previewPkg.nameEn, price: previewPkg.price, currency: previewPkg.currency || "EGP" }
      : null
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/admin-public"
              className="p-1.5 rounded-lg hover:bg-raised text-muted hover:text-fg transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <h1 className="text-xl sm:text-2xl font-black text-fg tracking-tight">
              Promotional Offers & Discounts
            </h1>
          </div>
          <p className="text-xs text-muted mt-1">
            Configure time-limited discounts and promo rates displayed on the homepage
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-control bg-brand text-brand-contrast text-xs font-bold hover:bg-brand-hover shadow-glow transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Offer</span>
        </button>
      </div>

      <div className="bg-card border border-line rounded-card p-5 shadow-card flex flex-col sm:flex-row sm:items-end gap-4">
        <div className="flex-1">
          <label className="text-[11px] font-bold text-muted block mb-1">Visitor popup for active offers</label>
          <select
            value={popupStyle}
            onChange={(e) => setPopupStyle(e.target.value)}
            className="w-full px-3 py-2 rounded-control bg-raised border border-line text-fg text-xs focus:outline-none focus:border-brand"
          >
            <option value="modal">Popup (centered on desktop, bottom sheet on mobile)</option>
            <option value="banner">Small bottom banner</option>
            <option value="off">Off (offers only appear in the page)</option>
          </select>
        </div>
        <div className="sm:w-48">
          <label className="text-[11px] font-bold text-muted block mb-1">Show again after (hours)</label>
          <input
            type="number"
            min="1"
            value={popupHours}
            onChange={(e) => setPopupHours(e.target.value)}
            className="w-full px-3 py-2 rounded-control bg-raised border border-line text-fg text-xs focus:outline-none focus:border-brand"
          />
        </div>
        <button
          type="button"
          onClick={savePopupSettings}
          className="px-4 py-2 rounded-control bg-brand text-brand-contrast text-xs font-bold"
        >
          {settingsSaved ? "Saved ✓" : "Save popup settings"}
        </button>
      </div>

      <div className="bg-card border border-line rounded-card overflow-hidden shadow-card">
        {loading ? (
          <div className="p-10 text-center text-xs text-muted font-bold">
            Loading promotional offers...
          </div>
        ) : offers.length === 0 ? (
          <div className="p-10 text-center text-xs text-muted font-medium">
            No promotional offers configured. Click &quot;Add New Offer&quot; to create one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-raised border-b border-line text-muted uppercase font-bold text-[10px]">
                <tr>
                  <th className="px-5 py-3">Offer Title</th>
                  <th className="px-5 py-3">Linked Package</th>
                  <th className="px-5 py-3">Benefit / Discount</th>
                  <th className="px-5 py-3">Valid Until</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {offers.map((o) => (
                  <tr key={o.id} className="hover:bg-raised/40 transition-colors">
                    <td className="px-5 py-4 font-bold text-fg">{o.title}</td>
                    <td className="px-5 py-4 text-muted">
                      {o.package ? o.package.nameEn : "All Packages"}
                    </td>
                    <td className="px-5 py-4 font-black text-brand">
                      {o.discount ? `${o.discount}% OFF` : o.promoPrice ? `${o.promoPrice} EGP` : "Deal"}
                    </td>
                    <td className="px-5 py-4 text-slate-300">
                      {new Date(o.endDate).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4">
                      {o.isActive ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-500">
                          <CheckCircle className="w-3 h-3" /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-500/15 text-muted">
                          <XCircle className="w-3 h-3" /> Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(o)}
                        className="p-1.5 rounded-control bg-raised hover:bg-overlay text-fg transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(o.id)}
                        className="p-1.5 rounded-control bg-red-500/10 hover:bg-red-500/20 text-red-500 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-card border border-line rounded-card max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <h3 className="text-base font-bold text-fg">
                {editingOffer ? "Edit Promotional Offer" : "Add Promotional Offer"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-control text-muted hover:text-fg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[11px] font-bold text-muted block mb-1">
                  Offer Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-control bg-raised border border-line text-fg text-xs focus:outline-none focus:border-brand"
                  placeholder="e.g. Early Bird Spring Pass"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-muted block mb-1">
                  Applicable Package (Optional)
                </label>
                <select
                  value={formData.packageId}
                  onChange={(e) => setFormData({ ...formData, packageId: e.target.value })}
                  className="w-full px-3 py-2 rounded-control bg-raised border border-line text-fg text-xs focus:outline-none focus:border-brand"
                >
                  <option value="">All Packages / General Offer</option>
                  {packages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nameEn} ({p.price} EGP)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-muted block mb-1">
                    Discount Percentage (%)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={formData.discount}
                    onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
                    className="w-full px-3 py-2 rounded-control bg-raised border border-line text-fg text-xs focus:outline-none focus:border-brand"
                    placeholder="e.g. 15"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-muted block mb-1">
                    Special Promo Price (EGP)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.promoPrice}
                    onChange={(e) => setFormData({ ...formData, promoPrice: e.target.value })}
                    className="w-full px-3 py-2 rounded-control bg-raised border border-line text-fg text-xs focus:outline-none focus:border-brand"
                    placeholder="e.g. 3200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-muted block mb-1">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-control bg-raised border border-line text-fg text-xs focus:outline-none focus:border-brand"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-muted block mb-1">
                    End Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-control bg-raised border border-line text-fg text-xs focus:outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-muted block mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-control bg-raised border border-line text-fg text-xs focus:outline-none focus:border-brand"
                  placeholder="Explain eligibility, bonuses, or promo conditions..."
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-muted block mb-2">Display template</label>
                <div className="grid grid-cols-3 gap-2">
                  {TEMPLATES.map((t) => (
                    <button
                      type="button"
                      key={t.id}
                      onClick={() => setFormData({ ...formData, template: t.id })}
                      className={`p-2.5 rounded-control border text-left transition-colors ${
                        formData.template === t.id ? "border-brand bg-brand-soft" : "border-line bg-raised"
                      }`}
                    >
                      <div className="text-[11px] font-black text-fg">{t.label}</div>
                      <div className="text-[10px] text-muted mt-0.5">{t.hint}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-muted block mb-1">Offer image</label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    try {
                      setPendingImage(await fileToDataUrl(f));
                      setRemoveImage(false);
                    } catch {
                      alert("Could not read this image");
                    }
                  }}
                  className="text-xs text-muted"
                />
                {(editingOffer?.imageUpdatedAt || pendingImage) && !removeImage && (
                  <button
                    type="button"
                    onClick={() => {
                      setPendingImage(null);
                      setRemoveImage(true);
                    }}
                    className="ml-3 text-xs font-bold text-red-500"
                  >
                    Remove image
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-muted block mb-1">Small badge text (optional)</label>
                  <input
                    type="text"
                    value={formData.badgeText}
                    onChange={(e) => setFormData({ ...formData, badgeText: e.target.value })}
                    className="w-full px-3 py-2 rounded-control bg-raised border border-line text-fg text-xs focus:outline-none focus:border-brand"
                    placeholder="e.g. NEW YEAR"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-muted block mb-1">Button text (optional)</label>
                  <input
                    type="text"
                    value={formData.ctaLabel}
                    onChange={(e) => setFormData({ ...formData, ctaLabel: e.target.value })}
                    className="w-full px-3 py-2 rounded-control bg-raised border border-line text-fg text-xs focus:outline-none focus:border-brand"
                    placeholder="Claim on WhatsApp"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-muted block mb-1">WhatsApp message (optional)</label>
                <input
                  type="text"
                  value={formData.ctaPrefill}
                  onChange={(e) => setFormData({ ...formData, ctaPrefill: e.target.value })}
                  className="w-full px-3 py-2 rounded-control bg-raised border border-line text-fg text-xs focus:outline-none focus:border-brand"
                  placeholder="Text that opens pre-written in WhatsApp"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 items-end">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="showPopupOffer"
                    checked={formData.showPopup}
                    onChange={(e) => setFormData({ ...formData, showPopup: e.target.checked })}
                    className="rounded text-brand focus:ring-brand"
                  />
                  <label htmlFor="showPopupOffer" className="text-xs font-bold text-fg cursor-pointer">
                    Show as popup to visitors
                  </label>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-muted block mb-1">Priority (higher shows first)</label>
                  <input
                    type="number"
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full px-3 py-2 rounded-control bg-raised border border-line text-fg text-xs focus:outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-muted block mb-1">Live preview</label>
                <div className="rounded-card bg-[#09090f] p-3">
                  <OfferCard
                    offer={previewOffer}
                    whatsappNumber=""
                    template={formData.template}
                    previewImage={removeImage ? null : pendingImage}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isActiveOffer"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded text-brand focus:ring-brand"
                />
                <label htmlFor="isActiveOffer" className="text-xs font-bold text-fg cursor-pointer">
                  Active (Show on Public Site)
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-line">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-control bg-raised hover:bg-overlay text-fg text-xs font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-control bg-brand hover:bg-brand-hover text-brand-contrast text-xs font-bold shadow-glow transition-all"
                >
                  {editingOffer ? "Save Changes" : "Create Offer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
