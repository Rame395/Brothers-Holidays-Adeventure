"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Edit3,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Plus,
  Trash2,
  Upload,
  UploadCloud,
  X,
} from "lucide-react";
import AdminShell, { type AdminIdentityDTO } from "@/components/admin/AdminShell";
import { authFetch } from "@/lib/auth/client";
import type { GalleryItemDTO } from "@/lib/types";

const GALLERY_CATEGORIES = [
  "Treks & Trails",
  "Mountain Peaks",
  "Base Camps",
  "Culture & Villages",
  "Team & Expeditions",
  "Helicopter & Views",
];

interface GalleryFormState {
  title: string;
  imageUrl: string;
  category: string;
  location: string;
  caption: string;
  sortOrder: number;
  isPublished: boolean;
}

const EMPTY_FORM: GalleryFormState = {
  title: "",
  imageUrl: "",
  category: "Treks & Trails",
  location: "",
  caption: "",
  sortOrder: 0,
  isPublished: true,
};

function filenameToTitle(filename: string): string {
  const base = filename.replace(/\.[^.]+$/, "");
  const clean = base.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
  if (!clean || clean.length < 2) return "Himalayan Expedition Photo";
  return clean
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ")
    .slice(0, 140);
}

export default function AdminGalleryClient({
  admin,
  permissions,
  initialItems,
  canWrite,
}: {
  admin: AdminIdentityDTO;
  permissions: readonly string[];
  initialItems: GalleryItemDTO[];
  canWrite: boolean;
}) {
  const router = useRouter();
  const bulkInputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<GalleryItemDTO[]>(initialItems);
  const [filterCat, setFilterCat] = useState<string>("ALL");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<GalleryFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [bulkUploading, setBulkUploading] = useState(false);
  const [bulkCategory, setBulkCategory] = useState("Treks & Trails");
  const [bulkLocation, setBulkLocation] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>(GALLERY_CATEGORIES);
    for (const item of items) {
      if (item.category) set.add(item.category);
    }
    return Array.from(set);
  }, [items]);

  const filteredItems = useMemo(() => {
    if (filterCat === "ALL") return items;
    return items.filter((item) => item.category === filterCat);
  }, [items, filterCat]);

  const openCreateForm = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      sortOrder: items.length + 1,
    });
    setFormOpen(true);
    setFeedback(null);
  };

  const openEditForm = (item: GalleryItemDTO) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      imageUrl: item.imageUrl,
      category: item.category || "Treks & Trails",
      location: item.location ?? "",
      caption: item.caption ?? "",
      sortOrder: item.sortOrder,
      isPublished: item.isPublished,
    });
    setFormOpen(true);
    setFeedback(null);
  };

  const handleBulkUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0 || !canWrite) return;
    setBulkUploading(true);
    setFeedback(null);

    let uploadedCount = 0;
    let lastError = "";
    const createdItems: GalleryItemDTO[] = [];
    const baseOrder = items.length;

    try {
      const files = Array.from(fileList);
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", "gallery");

        const upRes = await authFetch("/api/admin/upload", {
          method: "POST",
          body: fd,
        });
        const upJson = (await upRes.json()) as {
          ok?: boolean;
          url?: string;
          error?: string;
        };
        if (!upRes.ok || !upJson.ok || !upJson.url) {
          lastError = upJson.error || `Upload failed for ${file.name}.`;
          continue;
        }

        const createRes = await authFetch("/api/admin/gallery", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: filenameToTitle(file.name),
            imageUrl: upJson.url,
            category: bulkCategory.trim() || "Treks & Trails",
            location: bulkLocation.trim() || null,
            caption: null,
            sortOrder: baseOrder + i + 1,
            isPublished: true,
          }),
        });
        const createJson = (await createRes.json()) as {
          ok?: boolean;
          item?: GalleryItemDTO;
          error?: string;
        };
        if (createRes.ok && createJson.ok && createJson.item) {
          createdItems.push(createJson.item);
          uploadedCount += 1;
        } else {
          lastError = createJson.error || `Failed to save ${file.name}.`;
        }
      }

      if (createdItems.length > 0) {
        setItems((prev) =>
          [...prev, ...createdItems].sort((a, b) => a.sortOrder - b.sortOrder)
        );
        router.refresh();
      }

      if (uploadedCount > 0 && !lastError) {
        setFeedback({
          type: "ok",
          text: `Added ${uploadedCount} ${uploadedCount === 1 ? "photo" : "photos"} to the live Gallery.`,
        });
      } else if (uploadedCount > 0) {
        setFeedback({
          type: "ok",
          text: `Added ${uploadedCount} photos, though one failed: ${lastError}`,
        });
      } else {
        setFeedback({
          type: "err",
          text: lastError || "Could not upload selected images.",
        });
      }
    } catch {
      setFeedback({ type: "err", text: "Network error during image upload." });
    } finally {
      setBulkUploading(false);
      if (bulkInputRef.current) bulkInputRef.current.value = "";
    }
  };

  const handleSingleImageUpload = async (file: File | null) => {
    if (!file || !canWrite) return;
    setUploading(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "gallery");
      const res = await authFetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json()) as {
        ok?: boolean;
        url?: string;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.url) {
        setFeedback({ type: "err", text: json.error || "Image upload failed." });
        return;
      }
      setForm((prev) => ({
        ...prev,
        imageUrl: json.url!,
        title: prev.title.trim() ? prev.title : filenameToTitle(file.name),
      }));
    } catch {
      setFeedback({ type: "err", text: "Network error during upload." });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWrite) return;
    setSaving(true);
    setFeedback(null);

    try {
      const payload = {
        title: form.title.trim(),
        imageUrl: form.imageUrl.trim(),
        category: form.category.trim() || "Treks & Trails",
        location: form.location.trim() || null,
        caption: form.caption.trim() || null,
        sortOrder: Number.isFinite(form.sortOrder) ? form.sortOrder : 0,
        isPublished: form.isPublished,
      };

      const url = editingId
        ? `/api/admin/gallery/${editingId}`
        : "/api/admin/gallery";
      const method = editingId ? "PATCH" : "POST";

      const res = await authFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        item?: GalleryItemDTO;
        error?: string;
      };

      if (!res.ok || !json.ok || !json.item) {
        setFeedback({
          type: "err",
          text: json.error || "Unable to save gallery photo.",
        });
        return;
      }

      const saved = json.item;
      setItems((prev) => {
        const updated = editingId
          ? prev.map((m) => (m.id === saved.id ? saved : m))
          : [...prev, saved];
        return [...updated].sort((a, b) => a.sortOrder - b.sortOrder);
      });
      setFormOpen(false);
      setEditingId(null);
      setFeedback({
        type: "ok",
        text: editingId
          ? "Gallery photo updated."
          : "Photo added and live on /gallery.",
      });
      router.refresh();
    } catch {
      setFeedback({ type: "err", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (item: GalleryItemDTO) => {
    if (!canWrite || busyId) return;
    setBusyId(item.id);
    setFeedback(null);
    try {
      const res = await authFetch(`/api/admin/gallery/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !item.isPublished }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        item?: GalleryItemDTO;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.item) {
        setFeedback({
          type: "err",
          text: json.error || "Could not update status.",
        });
        return;
      }
      setItems((prev) =>
        prev.map((row) => (row.id === item.id ? json.item! : row))
      );
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: GalleryItemDTO) => {
    if (!canWrite || busyId) return;
    if (!window.confirm(`Delete "${item.title}" from the Gallery?`)) return;
    setBusyId(item.id);
    setFeedback(null);
    try {
      const res = await authFetch(`/api/admin/gallery/${item.id}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setFeedback({
          type: "err",
          text: json.error || "Could not delete gallery photo.",
        });
        return;
      }
      setItems((prev) => prev.filter((row) => row.id !== item.id));
      setFeedback({ type: "ok", text: "Gallery photo removed." });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AdminShell
      admin={admin}
      permissions={permissions}
      title="Photo Gallery"
      subtitle="Upload expedition photos, organize them by category, and publish directly to the public /gallery page."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/gallery"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-[4px] border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-[#3f6e15] hover:text-[#3f6e15] transition-colors"
          >
            <span>View Live Gallery</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          {canWrite && (
            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center gap-2 rounded-[4px] bg-[#3f6e15] hover:bg-[#315710] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Photo Details</span>
            </button>
          )}
        </div>
      }
    >
      {feedback && (
        <div
          className={`mb-5 rounded-[4px] border px-4 py-3 text-sm flex items-center justify-between ${
            feedback.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-current/70 hover:text-current cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Quick Bulk Uploader Card */}
      {canWrite && (
        <div className="mb-6 rounded-[4px] border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-[#1c1917] uppercase tracking-wider">
                Quick Multi-Photo Upload
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Select one or many JPG/PNG/WebP photos at once to publish immediately to the gallery.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Default Category
                </label>
                <select
                  value={bulkCategory}
                  onChange={(e) => setBulkCategory(e.target.value)}
                  className="rounded-[3px] border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-[#1c1917]"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Default Location (Optional)
                </label>
                <input
                  type="text"
                  value={bulkLocation}
                  onChange={(e) => setBulkLocation(e.target.value)}
                  placeholder="e.g. Khumbu, Nepal"
                  className="rounded-[3px] border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-[#1c1917]"
                />
              </div>
            </div>
          </div>

          <label
            className={`flex flex-col items-center justify-center rounded-[4px] border-2 border-dashed px-4 py-7 text-center transition-colors ${
              bulkUploading
                ? "border-[#3f6e15]/40 bg-[#f4f8ee] cursor-wait"
                : "border-slate-300 bg-[#f8fafc] hover:border-[#3f6e15] hover:bg-[#f4f8ee]/50 cursor-pointer"
            }`}
          >
            <input
              ref={bulkInputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              disabled={bulkUploading}
              onChange={(e) => void handleBulkUpload(e.target.files)}
              className="hidden"
            />
            {bulkUploading ? (
              <Loader2 className="h-6 w-6 animate-spin text-[#3f6e15]" />
            ) : (
              <UploadCloud className="h-6 w-6 text-[#3f6e15]" />
            )}
            <p className="mt-2 text-sm font-semibold text-[#1c1917]">
              {bulkUploading
                ? "Uploading and saving photos..."
                : "Click to upload multiple gallery photos"}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              JPG, PNG, or WebP (up to 5 MB each)
            </p>
          </label>
        </div>
      )}

      {/* Single / Edit Photo Form */}
      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="mb-6 rounded-[4px] border border-slate-200 bg-white p-6 shadow-xs space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="font-heading text-lg font-bold text-[#1c1917]">
              {editingId ? "Edit Gallery Photo" : "Add Gallery Photo"}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Photo Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Ama Dablam Sunrise from Pangboche"
                className="w-full rounded-[3px] border border-slate-300 px-3 py-2 text-sm focus:border-[#3f6e15] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Category *
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-[3px] border border-slate-300 px-3 py-2 text-sm bg-white focus:border-[#3f6e15] focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Location / Elevation (Optional)
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g. Everest Region · 5,364 m"
                className="w-full rounded-[3px] border border-slate-300 px-3 py-2 text-sm focus:border-[#3f6e15] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Display Order
              </label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) =>
                  setForm({
                    ...form,
                    sortOrder: parseInt(e.target.value, 10) || 0,
                  })
                }
                className="w-full rounded-[3px] border border-slate-300 px-3 py-2 text-sm focus:border-[#3f6e15] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Image *
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 rounded-[3px] border border-slate-300 bg-slate-50 hover:bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-700 cursor-pointer">
                {uploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                <span>{uploading ? "Uploading..." : "Upload Photo"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) =>
                    void handleSingleImageUpload(e.target.files?.[0] ?? null)
                  }
                  className="hidden"
                />
              </label>
              <input
                type="text"
                required
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="/api/uploads/gallery/... or /images/..."
                className="flex-1 min-w-[220px] rounded-[3px] border border-slate-300 px-3 py-2 text-sm font-mono focus:border-[#3f6e15] focus:outline-none"
              />
            </div>
            {form.imageUrl && (
              <div className="mt-3 flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={form.imageUrl}
                  alt="Preview"
                  className="h-20 w-28 rounded-[3px] object-cover border border-slate-200"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Caption / Story (Optional)
            </label>
            <textarea
              rows={2}
              value={form.caption}
              onChange={(e) => setForm({ ...form, caption: e.target.value })}
              placeholder="Short trail note or expedition moment shown in the lightbox..."
              className="w-full rounded-[3px] border border-slate-300 px-3 py-2 text-sm focus:border-[#3f6e15] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) =>
                  setForm({ ...form, isPublished: e.target.checked })
                }
                className="h-4 w-4 rounded border-slate-300 text-[#3f6e15] focus:ring-[#3f6e15]"
              />
              <span>Visible on /gallery</span>
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-[3px] border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-[3px] bg-[#3f6e15] hover:bg-[#315710] px-5 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Check className="h-3.5 w-3.5" />
                )}
                <span>{editingId ? "Save Changes" : "Publish Photo"}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFilterCat("ALL")}
            className={`rounded-[3px] border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              filterCat === "ALL"
                ? "border-[#3f6e15] bg-[#3f6e15] text-white"
                : "border-slate-300 bg-white text-slate-700 hover:border-[#3f6e15]"
            }`}
          >
            All ({items.length})
          </button>
          {categories.map((cat) => {
            const count = items.filter((i) => i.category === cat).length;
            if (count === 0) return null;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCat(cat)}
                className={`rounded-[3px] border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  filterCat === cat
                    ? "border-[#3f6e15] bg-[#3f6e15] text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-[#3f6e15]"
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Gallery Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-[4px] border border-dashed border-slate-300 bg-white p-12 text-center">
          <ImageIcon className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">
            No gallery photos yet
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Use the multi-photo uploader above to publish your first Himalayan expedition photos.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className={`rounded-[4px] border bg-white overflow-hidden shadow-xs flex flex-col ${
                item.isPublished
                  ? "border-slate-200"
                  : "border-amber-200 bg-amber-50/30 opacity-75"
              }`}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />
                <span className="absolute top-2 left-2 rounded-[2px] bg-[#071018]/75 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                  {item.category}
                </span>
                {!item.isPublished && (
                  <span className="absolute top-2 right-2 rounded-[2px] bg-amber-500 px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
                    Hidden
                  </span>
                )}
              </div>

              <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-sm text-[#1c1917] line-clamp-1">
                    {item.title}
                  </h3>
                  {item.location && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500 truncate">
                      <MapPin className="h-3 w-3 text-[#3f6e15] shrink-0" />
                      <span>{item.location}</span>
                    </p>
                  )}
                  {item.caption && (
                    <p className="mt-1.5 text-xs text-slate-600 line-clamp-2">
                      {item.caption}
                    </p>
                  )}
                </div>

                {canWrite && (
                  <div className="flex items-center justify-between pt-2.5 border-t border-slate-100">
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => openEditForm(item)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-[#3f6e15] cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => void handleTogglePublished(item)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
                        title={item.isPublished ? "Hide from site" : "Publish"}
                      >
                        {item.isPublished ? (
                          <EyeOff className="h-3.5 w-3.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => void handleDelete(item)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-800 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
