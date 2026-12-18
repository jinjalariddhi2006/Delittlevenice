import { useState, useEffect } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  X,
  FolderKanban,
} from "lucide-react";
import {
  getAdminMenuData,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../../services/menuService";
import { STORAGE_BUCKETS } from "../../services/supabase/storageService";
import { slugify } from "../../utils/formatters";
import { useToast } from "../../context/ToastContext";
import AdminLoadingSkeleton from "../../components/shared/AdminLoadingSkeleton";
import ConfirmDialog from "../../components/shared/ConfirmDialog";
import ImageUploadField from "../../components/shared/ImageUploadField";
import StatusBadge from "../../components/shared/StatusBadge";

const EMPTY_CATEGORY = {
  name: "",
  slug: "",
  subtitle: "",
  description: "",
  image_url: "",
  storage_path: "",
  display_order: 0,
  is_enabled: true,
  is_curated: true,
};

export default function CategoryManagement() {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_CATEGORY);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await getAdminMenuData();
      setCategories(res.categories);
      setItems(res.items);
    } catch (err) {
      toast.error(err.message || "Failed to load categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const dishCountFor = (catId) =>
    items.filter((it) => it.category_id === catId).length;

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_CATEGORY,
      display_order: categories.length + 1,
    });
    setSlugTouched(false);
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({
      name: cat.name || "",
      slug: cat.slug || "",
      subtitle: cat.subtitle || "",
      description: cat.description || "",
      image_url: cat.image_url || "",
      storage_path: cat.storage_path || "",
      display_order: cat.display_order || 0,
      is_enabled: cat.is_enabled !== false,
      is_curated: cat.is_curated !== false,
    });
    setSlugTouched(true);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Category name is required.");
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        const updated = await updateCategory(editing.id, form);
        setCategories((prev) =>
          prev
            .map((c) => (c.id === editing.id ? updated : c))
            .sort((a, b) => a.display_order - b.display_order)
        );
        toast.success(`Updated category "${updated.name}".`);
      } else {
        const created = await createCategory(form);
        setCategories((prev) =>
          [...prev, created].sort((a, b) => a.display_order - b.display_order)
        );
        toast.success(`Created category "${created.name}".`);
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err.message || "Failed to save category.");
    } finally {
      setSaving(false);
    }
  };

  const moveOrder = async (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= categories.length) return;

    const current = categories[index];
    const swap = categories[targetIdx];

    try {
      const [u1, u2] = await Promise.all([
        updateCategory(current.id, { display_order: swap.display_order }),
        updateCategory(swap.id, { display_order: current.display_order }),
      ]);
      const next = [...categories];
      next[index] = u2;
      next[targetIdx] = u1;
      next.sort((a, b) => a.display_order - b.display_order);
      setCategories(next);
      toast.success("Category order updated.");
    } catch (err) {
      toast.error(err.message || "Failed to reorder categories.");
    }
  };

  const toggleEnabled = async (cat) => {
    try {
      const updated = await updateCategory(cat.id, {
        is_enabled: !cat.is_enabled,
      });
      setCategories((prev) =>
        prev.map((c) => (c.id === cat.id ? updated : c))
      );
      toast.success(
        `"${cat.name}" ${updated.is_enabled ? "enabled" : "disabled"}.`
      );
    } catch (err) {
      toast.error(err.message || "Failed to update category status.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteCategory(deleteTarget);
      setCategories((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      toast.success(
        `Deleted "${deleteTarget.name}". Associated dishes were safely preserved as Uncategorized.`
      );
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.message || "Failed to delete category.");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <AdminLoadingSkeleton rows={6} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#8C7052]">
            Menu Structure
          </p>
          <h1 className="font-serif-display text-3xl text-[#17110E] mt-1">
            Categories ({categories.length})
          </h1>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#17110E] text-[#F4EBDD] hover:bg-[#2A201B] text-xs font-medium uppercase tracking-wider cursor-pointer shadow-md"
        >
          <Plus className="w-4 h-4 text-[#C5A477]" />
          <span>Add Category</span>
        </button>
      </div>

      <div className="rounded-2xl bg-[#FAF6EE] border border-[#D8C5A8] overflow-hidden shadow-sm">
        {categories.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <FolderKanban className="w-8 h-8 text-[#8C7052] mx-auto" />
            <p className="font-serif-editorial text-2xl text-[#17110E]">
              No categories yet
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#17110E] text-[#D8C5A8] text-[10px] uppercase tracking-[0.2em]">
                  <th className="py-3.5 px-4">Order</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Dishes</th>
                  <th className="py-3.5 px-4">Visibility</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8C5A8]/60 text-xs">
                {categories.map((cat, idx) => {
                  const count = dishCountFor(cat.id);
                  return (
                    <tr key={cat.id} className="hover:bg-white/70">
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <span className="w-6 tabular-nums font-semibold text-[#8C7052]">
                            {cat.display_order}
                          </span>
                          <button
                            onClick={() => moveOrder(idx, -1)}
                            disabled={idx === 0}
                            className="p-1 rounded border border-[#D8C5A8] bg-white disabled:opacity-30 cursor-pointer"
                            aria-label="Move up"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => moveOrder(idx, 1)}
                            disabled={idx === categories.length - 1}
                            className="p-1 rounded border border-[#D8C5A8] bg-white disabled:opacity-30 cursor-pointer"
                            aria-label="Move down"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {cat.image_url && (
                            <img
                              src={cat.image_url}
                              alt={cat.name}
                              className="w-10 h-10 rounded-lg object-cover border border-[#D8C5A8]"
                            />
                          )}
                          <div>
                            <p className="font-medium text-sm text-[#17110E]">
                              {cat.name}
                            </p>
                            <p className="text-[11px] text-[#8C7052]">
                              {cat.subtitle || cat.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold tabular-nums">
                        {count} items
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            onClick={() => toggleEnabled(cat)}
                            className="cursor-pointer"
                          >
                            <StatusBadge
                              label={cat.is_enabled ? "Enabled" : "Disabled"}
                              variant={cat.is_enabled ? "Available" : "Unavailable"}
                            />
                          </button>
                          {cat.is_curated && (
                            <StatusBadge label="Homepage Tab" variant="Featured" />
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => openEdit(cat)}
                            className="p-2 rounded-lg bg-white border border-[#D8C5A8] hover:border-[#C5A477] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(cat)}
                            className="p-2 rounded-lg bg-white border border-[#D8C5A8] text-red-700 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#090807]/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !saving && setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[90vh] rounded-2xl bg-[#FAF6EE] border border-[#D8C5A8] shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="px-6 py-4 bg-[#17110E] text-[#F4EBDD] flex items-center justify-between">
              <h2 className="font-serif-display text-xl">
                {editing ? `Edit Category: ${editing.name}` : "Add Category"}
              </h2>
              <button
                onClick={() => !saving && setModalOpen(false)}
                className="text-[#D8C5A8] hover:text-[#F4EBDD] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="p-6 overflow-y-auto space-y-4 text-xs"
            >
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        name: e.target.value,
                        slug: slugTouched ? p.slug : slugify(e.target.value),
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8] text-[#17110E] focus:outline-none focus:border-[#C5A477]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
                    Slug *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setForm((p) => ({ ...p, slug: e.target.value }));
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8] text-[#17110E] focus:outline-none focus:border-[#C5A477]"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
                    Subtitle
                  </label>
                  <input
                    type="text"
                    value={form.subtitle}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, subtitle: e.target.value }))
                    }
                    placeholder="e.g. Hand-Stretched 9&quot; Oven Crusts"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8] text-[#17110E] focus:outline-none focus:border-[#C5A477]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={form.display_order}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        display_order: Number(e.target.value) || 0,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8] text-[#17110E] focus:outline-none focus:border-[#C5A477]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8] text-[#17110E] focus:outline-none focus:border-[#C5A477]"
                />
              </div>

              <ImageUploadField
                label="Category Image (Optional)"
                bucket={STORAGE_BUCKETS.MENU}
                prefix="categories"
                imageUrl={form.image_url}
                onChange={({ image_url, storage_path }) =>
                  setForm((p) => ({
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
                    checked={form.is_enabled}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, is_enabled: e.target.checked }))
                    }
                    className="accent-[#17110E]"
                  />
                  <span className="font-medium text-[#17110E]">
                    Enabled on Public Website
                  </span>
                </label>
                <label className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-[#D8C5A8] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_curated}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, is_curated: e.target.checked }))
                    }
                    className="accent-[#17110E]"
                  />
                  <span className="font-medium text-[#17110E]">
                    Show in Homepage Menu Tabs
                  </span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#D8C5A8]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                  className="px-4 py-2.5 rounded-xl border border-[#D8C5A8] text-[#17110E] hover:bg-[#EFE4D2] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-[#17110E] text-[#F4EBDD] hover:bg-[#2A201B] font-medium uppercase tracking-wider cursor-pointer disabled:opacity-60"
                >
                  {saving ? "Saving..." : editing ? "Save Changes" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category Safely"
        message={
          deleteTarget
            ? `Deleting "${deleteTarget.name}" will NOT delete its ${dishCountFor(
                deleteTarget.id
              )} associated menu item(s) — they will safely remain in the database as Uncategorized so you can reassign them anytime. Continue?`
            : ""
        }
        confirmLabel="Delete Category"
        destructive
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
