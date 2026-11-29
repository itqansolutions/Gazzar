"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Trophy,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  Star,
  ArrowLeft,
  X,
  ImagePlus
} from "lucide-react";

interface ChampionshipItem {
  id: string;
  title: string;
  description?: string | null;
  year?: number | null;
  results?: string | null;
  imageUrls: string[];
  isPublished: boolean;
  isFeatured: boolean;
  displayOrder: number;
}

// Resize in the browser so phone photos stay small (max 1600px, JPEG).
async function shrinkImage(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("resize failed"))), "image/jpeg", 0.85)
  );
}

export default function AdminChampionshipsPage() {
  const [images, setImages] = useState<string[]>([]);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [imgError, setImgError] = useState("");
  const [championships, setChampionships] = useState<ChampionshipItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingChamp, setEditingChamp] = useState<ChampionshipItem | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    year: new Date().getFullYear(),
    results: "",
    isPublished: true,
    isFeatured: false,
    displayOrder: 1
  });

  const uploadFile = async (id: string, file: File): Promise<string[] | null> => {
    const blob = await shrinkImage(file);
    const fd = new FormData();
    fd.append("file", blob, "image.jpg");
    const res = await fetch(`/api/admin-public/championships/${id}/images`, { method: "POST", body: fd });
    const json = await res.json();
    if (!json.success) throw new Error(json.error || "Upload failed");
    return json.data.imageUrls as string[];
  };

  const handlePickFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    setImgError("");
    if (!editingChamp) {
      setPendingFiles((p) => [...p, ...files]);
      return;
    }
    setBusy(true);
    try {
      let urls = images;
      for (const f of files) urls = (await uploadFile(editingChamp.id, f)) || urls;
      setImages(urls);
      loadChampionships();
    } catch (err: any) {
      setImgError(err.message || "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  const removeSavedImage = async (index: number) => {
    if (!editingChamp || !confirm("Remove this image?")) return;
    setBusy(true);
    setImgError("");
    try {
      const res = await fetch(`/api/admin-public/championships/${editingChamp.id}/images?index=${index}`, {
        method: "DELETE"
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error || "Remove failed");
      setImages(json.data.imageUrls);
      loadChampionships();
    } catch (err: any) {
      setImgError(err.message || "Remove failed");
    } finally {
      setBusy(false);
    }
  };

  const loadChampionships = () => {
    setLoading(true);
    fetch("/api/admin-public/championships")
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) {
          setChampionships(res.data);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadChampionships();
  }, []);

  const openAddModal = () => {
    setEditingChamp(null);
    setImages([]);
    setPendingFiles([]);
    setImgError("");
    setFormData({
      title: "",
      description: "",
      year: new Date().getFullYear(),
      results: "1st Place Team Division",
      isPublished: true,
      isFeatured: false,
      displayOrder: championships.length + 1
    });
    setIsModalOpen(true);
  };

  const openEditModal = (ch: ChampionshipItem) => {
    setEditingChamp(ch);
    setImages(ch.imageUrls || []);
    setPendingFiles([]);
    setImgError("");
    setFormData({
      title: ch.title,
      description: ch.description || "",
      year: ch.year || new Date().getFullYear(),
      results: ch.results || "",
      isPublished: ch.isPublished,
      isFeatured: ch.isFeatured,
      displayOrder: ch.displayOrder
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: formData.title,
      description: formData.description || null,
      year: Number(formData.year),
      results: formData.results || null,
      isPublished: formData.isPublished,
      isFeatured: formData.isFeatured,
      displayOrder: Number(formData.displayOrder)
    };

    try {
      setBusy(true);
      if (editingChamp) {
        await fetch(`/api/admin-public/championships/${editingChamp.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      } else {
        const res = await fetch("/api/admin-public/championships", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const json = await res.json();
        if (json.success) {
          for (const f of pendingFiles) await uploadFile(json.data.id, f);
        }
      }
      setIsModalOpen(false);
      loadChampionships();
    } catch (err) {
      console.error("Save error:", err);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this championship record?")) return;
    try {
      await fetch(`/api/admin-public/championships/${id}`, { method: "DELETE" });
      loadChampionships();
    } catch (err) {
      console.error("Delete error:", err);
    }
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
              Championships & Medals
            </h1>
          </div>
          <p className="text-xs text-muted mt-1">
            Showcase tournament titles, medals, and team trophies on the academy homepage
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-control bg-brand text-brand-contrast text-xs font-bold hover:bg-brand-hover shadow-glow transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add Championship</span>
        </button>
      </div>

      <div className="bg-card border border-line rounded-card overflow-hidden shadow-card">
        {loading ? (
          <div className="p-10 text-center text-xs text-muted font-bold">
            Loading championship records...
          </div>
        ) : championships.length === 0 ? (
          <div className="p-10 text-center text-xs text-muted font-medium">
            No championships found. Click &quot;Add Championship&quot; to create one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-raised border-b border-line text-muted uppercase font-bold text-[10px]">
                <tr>
                  <th className="px-5 py-3">Year</th>
                  <th className="px-5 py-3">Tournament Title</th>
                  <th className="px-5 py-3">Medal / Results</th>
                  <th className="px-5 py-3">Featured</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {championships.map((ch) => (
                  <tr key={ch.id} className="hover:bg-raised/40 transition-colors">
                    <td className="px-5 py-4 font-black text-amber-500">{ch.year || "—"}</td>
                    <td className="px-5 py-4 font-bold text-fg max-w-xs">
                      <div className="flex items-center gap-3">
                        {ch.imageUrls?.[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={ch.imageUrls[0]} alt="" className="w-10 h-10 rounded-control object-cover flex-shrink-0" />
                        ) : null}
                        <span>{ch.title}</span>
                        {ch.imageUrls?.length > 1 && (
                          <span className="text-[10px] text-muted">+{ch.imageUrls.length - 1}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 font-medium text-slate-300">
                      {ch.results || "—"}
                    </td>
                    <td className="px-5 py-4">
                      {ch.isFeatured ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500/15 text-amber-500 border border-amber-500/30">
                          <Star className="w-3 h-3 fill-amber-500" /> Featured
                        </span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      {ch.isPublished ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-500">
                          <CheckCircle className="w-3 h-3" /> Published
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-500/15 text-muted">
                          <XCircle className="w-3 h-3" /> Draft
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(ch)}
                        className="p-1.5 rounded-control bg-raised hover:bg-overlay text-fg transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(ch.id)}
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
          <div className="bg-card border border-line rounded-card max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <h3 className="text-base font-bold text-fg">
                {editingChamp ? "Edit Championship Record" : "Add Championship Record"}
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
                  Tournament Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-control bg-raised border border-line text-fg text-xs focus:outline-none focus:border-brand"
                  placeholder="e.g. National Cross-Training Championship"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-muted block mb-1">
                    Year *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-control bg-raised border border-line text-fg text-xs focus:outline-none focus:border-brand"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-muted block mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={formData.displayOrder}
                    onChange={(e) =>
                      setFormData({ ...formData, displayOrder: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-control bg-raised border border-line text-fg text-xs focus:outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-muted block mb-1">
                  Results / Placement
                </label>
                <input
                  type="text"
                  value={formData.results}
                  onChange={(e) => setFormData({ ...formData, results: e.target.value })}
                  className="w-full px-3 py-2 rounded-control bg-raised border border-line text-fg text-xs focus:outline-none focus:border-brand"
                  placeholder="e.g. 1st Place Team Division, Gold Medal"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-muted block mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-control bg-raised border border-line text-fg text-xs focus:outline-none focus:border-brand"
                  placeholder="Details about the event, squad roster, and performance..."
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-muted block mb-2">Images</label>
                <div className="grid grid-cols-3 gap-2">
                  {images.map((u, i) => (
                    <div key={u + i} className="relative aspect-square rounded-control overflow-hidden bg-raised border border-line">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={u} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => removeSavedImage(i)}
                        className="absolute top-1 right-1 p-1 rounded-full bg-black/70 text-white hover:bg-red-600"
                        title="Remove image"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  {pendingFiles.map((f, i) => (
                    <div key={f.name + i} className="relative aspect-square rounded-control overflow-hidden bg-raised border border-dashed border-line">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={URL.createObjectURL(f)} alt="" className="w-full h-full object-cover opacity-80" />
                      <button
                        type="button"
                        onClick={() => setPendingFiles((p) => p.filter((_, k) => k !== i))}
                        className="absolute top-1 right-1 p-1 rounded-full bg-black/70 text-white hover:bg-red-600"
                        title="Remove image"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  <label className="aspect-square rounded-control border border-dashed border-line flex flex-col items-center justify-center gap-1 text-muted hover:text-fg hover:border-brand cursor-pointer text-[11px] font-bold">
                    <ImagePlus className="w-5 h-5" />
                    <span>{busy ? "Uploading..." : "Add images"}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      className="hidden"
                      disabled={busy}
                      onChange={handlePickFiles}
                    />
                  </label>
                </div>
                {imgError && <p className="text-[11px] text-red-500 mt-2">{imgError}</p>}
              </div>

              <div className="flex items-center gap-6 pt-2">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isFeaturedChamp"
                    checked={formData.isFeatured}
                    onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                    className="rounded text-brand focus:ring-brand"
                  />
                  <label htmlFor="isFeaturedChamp" className="text-xs font-bold text-fg cursor-pointer">
                    Featured Event
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isPublishedChamp"
                    checked={formData.isPublished}
                    onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                    className="rounded text-brand focus:ring-brand"
                  />
                  <label htmlFor="isPublishedChamp" className="text-xs font-bold text-fg cursor-pointer">
                    Published
                  </label>
                </div>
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
                  {editingChamp ? "Save Changes" : "Create Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
