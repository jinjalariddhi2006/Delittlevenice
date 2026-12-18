import { useState, useEffect, useRef } from "react";
import {
  Upload,
  Plus,
  Pencil,
  Trash2,
  Star,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  X,
  Images,
} from "lucide-react";
import {
  GALLERY_CATEGORIES,
  getAdminGalleryImages,
  createGalleryImage,
  updateGalleryImage,
  deleteGalleryImage,
} from "../../services/galleryService";
import {
  STORAGE_BUCKETS,
  validateImageFile,
  uploadImageToBucket,
} from "../../services/supabase/storageService";
import { useToast } from "../../context/ToastContext";
import AdminLoadingSkeleton from "../../components/shared/AdminLoadingSkeleton";
import ConfirmDialog from "../../components/shared/ConfirmDialog";
import ImageUploadField from "../../components/shared/ImageUploadField";
import StatusBadge from "../../components/shared/StatusBadge";

export default function GalleryManagement() {
  const toast = useToast();
  const multiInputRef = useRef(null);

  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState("All");

  // Multi-upload staging queue
  const [uploadQueue, setUploadQueue] = useState([]);
  const [uploadingQueue, setUploadingQueue] = useState(false);

  // Edit modal
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadImages = async () => {
    setLoading(true);
    try {
      const data = await getAdminGalleryImages();
      setImages(data);
    } catch (err) {
      toast.error(err.message || "Failed to load gallery images.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadImages();
  }, []);

  const handleMultiFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const staged = [];
    for (const file of files) {
      const err = validateImageFile(file);
      if (err) {
        toast.error(`${file.name}: ${err}`);
        continue;
      }
      const baseTitle = file.name
        .replace(/\.[^.]+$/, "")
        .replace(/[-_]+/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());

      staged.push({
        localId: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        title: baseTitle,
        description: "",
        category: "Ambience",
        is_featured: false,
        is_published: true,
      });
    }

    if (staged.length > 0) {
      setUploadQueue((prev) => [...prev, ...staged]);
    }
    if (multiInputRef.current) multiInputRef.current.value = "";
  };

  const removeFromQueue = (localId) => {
    setUploadQueue((prev) => {
      const found = prev.find((q) => q.localId === localId);
      if (found) URL.revokeObjectURL(found.previewUrl);
      return prev.filter((q) => q.localId !== localId);
    });
  };

  const updateQueueItem = (localId, patch) => {
    setUploadQueue((prev) =>
      prev.map((q) => (q.localId === localId ? { ...q, ...patch } : q))
    );
  };

  const handleUploadAll = async () => {
    if (uploadQueue.length === 0) return;
    for (const item of uploadQueue) {
      if (!item.title.trim()) {
        toast.error("Please provide a title for every queued image.");
        return;
      }
    }

    setUploadingQueue(true);
    let successCount = 0;
    const baseOrder = images.length + 1;

    try {
      for (let i = 0; i < uploadQueue.length; i += 1) {
        const q = uploadQueue[i];
        const { publicUrl, storagePath } = await uploadImageToBucket(
          STORAGE_BUCKETS.GALLERY,
          q.file,
          "gallery"
        );
        const created = await createGalleryImage({
          title: q.title,
          description: q.description,
          category: q.category,
          image_url: publicUrl,
          storage_path: storagePath,
          is_featured: q.is_featured,
          is_published: q.is_published,
          display_order: baseOrder + i,
        });
        setImages((prev) => [...prev, created]);
        URL.revokeObjectURL(q.previewUrl);
        successCount += 1;
      }
      setUploadQueue([]);
      toast.success(`Uploaded ${successCount} photograph(s) to restaurant-gallery.`);
    } catch (err) {
      toast.error(err.message || "Error uploading gallery images.");
    } finally {
      setUploadingQueue(false);
    }
  };

  const openEdit = (img) => {
    setEditing(img);
    setEditForm({
      title: img.title || "",
      description: img.description || "",
      category: img.category || "Ambience",
      image_url: img.image_url || "",
      storage_path: img.storage_path || "",
      is_featured: Boolean(img.is_featured),
      is_published: img.is_published !== false,
      display_order: img.display_order || 0,
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editForm.title.trim() || !editForm.image_url.trim()) {
      toast.error("Title and image URL are required.");
      return;
    }

    setSavingEdit(true);
    try {
      const updated = await updateGalleryImage(editing.id, editForm);
      setImages((prev) =>
        prev
          .map((it) => (it.id === editing.id ? updated : it))
          .sort((a, b) => a.display_order - b.display_order)
      );
      toast.success(`Updated "${updated.title}".`);
      setEditing(null);
    } catch (err) {
      toast.error(err.message || "Failed to update gallery image.");
    } finally {
      setSavingEdit(false);
    }
  };

  const toggleField = async (img, field) => {
    try {
      const updated = await updateGalleryImage(img.id, { [field]: !img[field] });
      setImages((prev) => prev.map((it) => (it.id === img.id ? updated : it)));
      toast.success(
        field === "is_published"
          ? updated.is_published
            ? "Image published."
            : "Image unpublished."
          : updated.is_featured
            ? "Image featured on homepage 3D gallery."
            : "Removed from homepage 3D gallery."
      );
    } catch (err) {
      toast.error(err.message || "Failed to update image.");
    }
  };

  const moveOrder = async (index, dir) => {
    const filtered = visibleImages;
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= filtered.length) return;

    const a = filtered[index];
    const b = filtered[targetIdx];
    try {
      const [ua, ub] = await Promise.all([
        updateGalleryImage(a.id, { display_order: b.display_order }),
        updateGalleryImage(b.id, { display_order: a.display_order }),
      ]);
      setImages((prev) =>
        prev
          .map((item) =>
            item.id === ua.id ? ua : item.id === ub.id ? ub : item
          )
          .sort((x, y) => x.display_order - y.display_order)
      );
      toast.success("Display order updated.");
    } catch (err) {
      toast.error(err.message || "Failed to reorder.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const result = await deleteGalleryImage(deleteTarget);
      setImages((prev) => prev.filter((it) => it.id !== deleteTarget.id));
      toast.success(
        result.reason === "referenced_elsewhere"
          ? `Removed gallery entry "${deleteTarget.title}" (storage file kept because another record references it).`
          : `Deleted "${deleteTarget.title}" from gallery.`
      );
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.message || "Failed to delete gallery image.");
    } finally {
      setDeleting(false);
    }
  };

  const visibleImages =
    categoryFilter === "All"
      ? images
      : images.filter((i) => i.category === categoryFilter);

  if (loading) return <AdminLoadingSkeleton rows={6} />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#8C7052]">
            Supabase Storage • restaurant-gallery
          </p>
          <h1 className="font-serif-display text-3xl text-[#17110E] mt-1">
            Gallery Management ({images.length})
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <input
            ref={multiInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={handleMultiFileSelect}
            className="hidden"
          />
          <button
            onClick={() => multiInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#17110E] text-[#F4EBDD] hover:bg-[#2A201B] text-xs font-medium uppercase tracking-wider cursor-pointer shadow-md"
          >
            <Upload className="w-4 h-4 text-[#C5A477]" />
            <span>Upload Multiple Photos</span>
          </button>
        </div>
      </div>

      {/* Multi-Upload Queue Preview */}
      {uploadQueue.length > 0 && (
        <div className="rounded-2xl bg-[#FAF6EE] border-2 border-[#C5A477] p-5 space-y-4 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D8C5A8] pb-3">
            <div>
              <h2 className="font-serif-display text-xl text-[#17110E]">
                Ready to Upload ({uploadQueue.length} photograph
                {uploadQueue.length > 1 ? "s" : ""})
              </h2>
              <p className="text-xs text-[#8C7052]">
                Only genuine restaurant, food, interior, exterior, or dining
                experience photographs.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  uploadQueue.forEach((q) => URL.revokeObjectURL(q.previewUrl));
                  setUploadQueue([]);
                }}
                disabled={uploadingQueue}
                className="px-3.5 py-2 rounded-xl border border-[#D8C5A8] text-xs text-[#17110E] hover:bg-[#EFE4D2] cursor-pointer"
              >
                Clear Queue
              </button>
              <button
                onClick={handleUploadAll}
                disabled={uploadingQueue}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#17110E] text-[#F4EBDD] text-xs font-medium uppercase tracking-wider cursor-pointer disabled:opacity-60"
              >
                <Plus className="w-3.5 h-3.5 text-[#C5A477]" />
                {uploadingQueue ? "Uploading..." : "Confirm & Upload All"}
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {uploadQueue.map((q) => (
              <div
                key={q.localId}
                className="p-3.5 rounded-xl bg-white border border-[#D8C5A8] flex gap-3.5 items-start"
              >
                <img
                  src={q.previewUrl}
                  alt={q.title}
                  className="w-24 h-24 rounded-lg object-cover shrink-0 border border-[#D8C5A8]"
                />
                <div className="flex-1 min-w-0 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={q.title}
                      onChange={(e) =>
                        updateQueueItem(q.localId, { title: e.target.value })
                      }
                      placeholder="Photo title *"
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-[#D8C5A8] text-[#17110E]"
                    />
                    <button
                      onClick={() => removeFromQueue(q.localId)}
                      className="text-[#8C7052] hover:text-red-700 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <select
                      value={q.category}
                      onChange={(e) =>
                        updateQueueItem(q.localId, { category: e.target.value })
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-[#D8C5A8] text-[#17110E]"
                    >
                      {GALLERY_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <label className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#FAF6EE] border border-[#D8C5A8] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={q.is_featured}
                        onChange={(e) =>
                          updateQueueItem(q.localId, {
                            is_featured: e.target.checked,
                          })
                        }
                      />
                      <span>Feature</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#FAF6EE] border border-[#D8C5A8] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={q.is_published}
                        onChange={(e) =>
                          updateQueueItem(q.localId, {
                            is_published: e.target.checked,
                          })
                        }
                      />
                      <span>Publish</span>
                    </label>
                  </div>

                  <input
                    type="text"
                    value={q.description}
                    onChange={(e) =>
                      updateQueueItem(q.localId, {
                        description: e.target.value,
                      })
                    }
                    placeholder="Short description..."
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#D8C5A8] text-[#17110E]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-2">
        {["All", ...GALLERY_CATEGORIES].map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
              categoryFilter === cat
                ? "bg-[#17110E] text-[#F4EBDD]"
                : "bg-[#FAF6EE] border border-[#D8C5A8] text-[#17110E] hover:border-[#C5A477]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Gallery Grid */}
      {visibleImages.length === 0 ? (
        <div className="rounded-2xl bg-[#FAF6EE] border border-[#D8C5A8] py-16 text-center space-y-2">
          <Images className="w-8 h-8 text-[#8C7052] mx-auto" />
          <p className="font-serif-editorial text-2xl text-[#17110E]">
            No photographs in this category
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleImages.map((img, idx) => (
            <div
              key={img.id}
              className="rounded-2xl bg-[#FAF6EE] border border-[#D8C5A8] overflow-hidden shadow-sm flex flex-col"
            >
              <div className="relative aspect-[4/3] bg-[#17110E] overflow-hidden">
                <img
                  src={img.image_url}
                  alt={img.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                  <StatusBadge label={img.category} />
                  {img.is_featured && <StatusBadge label="Featured" />}
                  {!img.is_published && <StatusBadge label="Draft" />}
                </div>
                <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-[#090807]/80 text-[#F4EBDD] text-[10px] tabular-nums">
                  Order #{img.display_order}
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <h3 className="font-serif-display text-lg text-[#17110E] leading-snug">
                    {img.title}
                  </h3>
                  <p className="text-xs text-[#8C7052] mt-1 line-clamp-2">
                    {img.description || "No description"}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#D8C5A8]/60 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => moveOrder(idx, -1)}
                      disabled={idx === 0}
                      className="p-1.5 rounded-lg bg-white border border-[#D8C5A8] disabled:opacity-30 cursor-pointer"
                      title="Move earlier"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => moveOrder(idx, 1)}
                      disabled={idx === visibleImages.length - 1}
                      className="p-1.5 rounded-lg bg-white border border-[#D8C5A8] disabled:opacity-30 cursor-pointer"
                      title="Move later"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => toggleField(img, "is_featured")}
                      className={`p-1.5 rounded-lg border cursor-pointer ${
                        img.is_featured
                          ? "bg-[#C5A477]/25 border-[#C5A477] text-[#17110E]"
                          : "bg-white border-[#D8C5A8] text-[#8C7052]"
                      }`}
                      title="Feature in 3D gallery"
                    >
                      <Star className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => toggleField(img, "is_published")}
                      className="p-1.5 rounded-lg bg-white border border-[#D8C5A8] cursor-pointer"
                      title={img.is_published ? "Unpublish" : "Publish"}
                    >
                      {img.is_published ? (
                        <Eye className="w-3.5 h-3.5 text-emerald-700" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5 text-[#8C7052]" />
                      )}
                    </button>
                    <button
                      onClick={() => openEdit(img)}
                      className="p-1.5 rounded-lg bg-white border border-[#D8C5A8] hover:border-[#C5A477] cursor-pointer"
                      title="Edit details"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(img)}
                      className="p-1.5 rounded-lg bg-white border border-[#D8C5A8] text-red-700 hover:bg-red-50 cursor-pointer"
                      title="Delete image"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editing && editForm && (
        <div
          className="fixed inset-0 z-50 bg-[#090807]/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !savingEdit && setEditing(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[90vh] rounded-2xl bg-[#FAF6EE] border border-[#D8C5A8] shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="px-6 py-4 bg-[#17110E] text-[#F4EBDD] flex items-center justify-between">
              <h2 className="font-serif-display text-xl">
                Edit Photograph Details
              </h2>
              <button
                onClick={() => !savingEdit && setEditing(null)}
                className="text-[#D8C5A8] hover:text-[#F4EBDD] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSaveEdit}
              className="p-6 overflow-y-auto space-y-4 text-xs"
            >
              <div>
                <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={editForm.title}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, title: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8] text-[#17110E]"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
                    Category
                  </label>
                  <select
                    value={editForm.category}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, category: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8] text-[#17110E]"
                  >
                    {GALLERY_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={editForm.display_order}
                    onChange={(e) =>
                      setEditForm((p) => ({
                        ...p,
                        display_order: Number(e.target.value) || 0,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8] text-[#17110E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, description: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8] text-[#17110E]"
                />
              </div>

              <ImageUploadField
                label="Photograph"
                bucket={STORAGE_BUCKETS.GALLERY}
                prefix="gallery"
                imageUrl={editForm.image_url}
                onChange={({ image_url, storage_path }) =>
                  setEditForm((p) => ({
                    ...p,
                    image_url,
                    storage_path: storage_path ?? p.storage_path,
                  }))
                }
              />

              <div className="grid sm:grid-cols-2 gap-3 pt-1">
                <label className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-[#D8C5A8] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editForm.is_published}
                    onChange={(e) =>
                      setEditForm((p) => ({
                        ...p,
                        is_published: e.target.checked,
                      }))
                    }
                  />
                  <span className="font-medium text-[#17110E]">
                    Published on Website
                  </span>
                </label>
                <label className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-[#D8C5A8] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editForm.is_featured}
                    onChange={(e) =>
                      setEditForm((p) => ({
                        ...p,
                        is_featured: e.target.checked,
                      }))
                    }
                  />
                  <span className="font-medium text-[#17110E]">
                    Featured in 3D Gallery
                  </span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#D8C5A8]">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  disabled={savingEdit}
                  className="px-4 py-2.5 rounded-xl border border-[#D8C5A8] text-[#17110E] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-6 py-2.5 rounded-xl bg-[#17110E] text-[#F4EBDD] font-medium uppercase tracking-wider cursor-pointer disabled:opacity-60"
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Gallery Photograph"
        message={`Delete "${deleteTarget?.title}" from the gallery? Any unreferenced Supabase Storage file will also be removed safely.`}
        confirmLabel="Delete Photo"
        destructive
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
