import { useState, useEffect, useMemo } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Star,
  Eye,
  EyeOff,
  X,
  UtensilsCrossed,
} from "lucide-react";
import {
  getAdminMenuData,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} from "../../services/menuService";
import { STORAGE_BUCKETS } from "../../services/supabase/storageService";
import {
  slugify,
  formatDishPrice,
  formatDateDisplay,
} from "../../utils/formatters";
import { useToast } from "../../context/ToastContext";
import AdminLoadingSkeleton from "../../components/shared/AdminLoadingSkeleton";
import ConfirmDialog from "../../components/shared/ConfirmDialog";
import ImageUploadField from "../../components/shared/ImageUploadField";
import StatusBadge from "../../components/shared/StatusBadge";

const EMPTY_FORM = {
  name: "",
  slug: "",
  description: "",
  category_id: "",
  price: "",
  price_label: "",
  badge: "",
  image_url: "",
  storage_path: "",
  is_featured: false,
  is_available: true,
  is_published: true,
  is_jain_available: true,
  display_order: 0,
};

const PAGE_SIZE = 12;

export default function MenuManagement() {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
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
      toast.error(err.message || "Failed to load menu items.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (categoryFilter === "uncategorized" && item.category_id !== null) {
        return false;
      }
      if (
        categoryFilter !== "all" &&
        categoryFilter !== "uncategorized" &&
        item.category_id !== categoryFilter
      ) {
        return false;
      }
      if (availabilityFilter === "available" && !item.is_available) return false;
      if (availabilityFilter === "unavailable" && item.is_available) return false;
      if (availabilityFilter === "featured" && !item.is_featured) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q)
      );
    });
  }, [items, search, categoryFilter, availabilityFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const paginatedItems = filteredItems.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  useEffect(() => {
    setPage(1);
  }, [search, categoryFilter, availabilityFilter]);

  const openCreateModal = () => {
    setEditingItem(null);
    setForm({
      ...EMPTY_FORM,
      category_id: categories[0]?.id || "",
    });
    setSlugTouched(false);
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      name: item.name || "",
      slug: item.slug || "",
      description: item.description || "",
      category_id: item.category_id || "",
      price: item.price !== null && item.price !== undefined ? String(item.price) : "",
      price_label: item.price_label || "",
      badge: item.badge || "",
      image_url: item.image_url || "",
      storage_path: item.storage_path || "",
      is_featured: Boolean(item.is_featured),
      is_available: item.is_available !== false,
      is_published: item.is_published !== false,
      is_jain_available: item.is_jain_available !== false,
      display_order: item.display_order || 0,
    });
    setSlugTouched(true);
    setModalOpen(true);
  };

  const handleNameChange = (value) => {
    setForm((prev) => ({
      ...prev,
      name: value,
      slug: slugTouched ? prev.slug : slugify(value),
    }));
  };

  const handlePriceChange = (value) => {
    setForm((prev) => {
      const autoLabel =
        value && !prev.price_label.includes("+") && !prev.price_label.includes("Menu")
          ? `₹${value}`
          : prev.price_label;
      return {
        ...prev,
        price: value,
        price_label: value ? autoLabel : prev.price_label,
      };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Dish name is required.");
      return;
    }
    if (form.price !== "" && Number(form.price) < 0) {
      toast.error("Price cannot be negative.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        price_label:
          form.price_label.trim() ||
          (form.price !== "" ? `₹${form.price}` : "Dine-in Menu"),
      };
      if (editingItem) {
        const updated = await updateMenuItem(editingItem.id, payload);
        setItems((prev) =>
          prev.map((it) => (it.id === editingItem.id ? updated : it))
        );
        toast.success(`Updated "${updated.name}".`);
      } else {
        const created = await createMenuItem(payload);
        setItems((prev) => [created, ...prev]);
        toast.success(`Added "${created.name}" to the menu.`);
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err.message || "Failed to save dish.");
    } finally {
      setSaving(false);
    }
  };

  const quickToggle = async (item, field) => {
    try {
      const updated = await updateMenuItem(item.id, { [field]: !item[field] });
      setItems((prev) => prev.map((it) => (it.id === item.id ? updated : it)));
      toast.success(
        `${item.name}: ${
          field === "is_available"
            ? updated.is_available
              ? "Marked Available"
              : "Marked Unavailable"
            : updated.is_featured
              ? "Featured on Homepage"
              : "Removed from Featured"
        }`
      );
    } catch (err) {
      toast.error(err.message || "Failed to update dish.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteMenuItem(deleteTarget);
      setItems((prev) => prev.filter((it) => it.id !== deleteTarget.id));
      toast.success(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.message || "Failed to delete dish.");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <AdminLoadingSkeleton rows={8} />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#8C7052]">
            La Carta Management
          </p>
          <h1 className="font-serif-display text-3xl text-[#17110E] mt-1">
            Menu Items ({items.length})
          </h1>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#17110E] text-[#F4EBDD] hover:bg-[#2A201B] text-xs font-medium uppercase tracking-wider cursor-pointer shadow-md"
        >
          <Plus className="w-4 h-4 text-[#C5A477]" />
          <span>Add New Dish</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="rounded-2xl bg-[#FAF6EE] border border-[#D8C5A8] p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8C7052] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search dish name, description, or slug..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-[#D8C5A8] text-xs text-[#17110E] focus:outline-none focus:border-[#C5A477]"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-white border border-[#D8C5A8] text-xs text-[#17110E] focus:outline-none focus:border-[#C5A477]"
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
          <option value="uncategorized">Uncategorized</option>
        </select>

        <select
          value={availabilityFilter}
          onChange={(e) => setAvailabilityFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-white border border-[#D8C5A8] text-xs text-[#17110E] focus:outline-none focus:border-[#C5A477]"
        >
          <option value="all">All Statuses</option>
          <option value="available">Available Only</option>
          <option value="unavailable">Unavailable Only</option>
          <option value="featured">Featured Dishes</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-[#FAF6EE] border border-[#D8C5A8] overflow-hidden shadow-sm">
        {paginatedItems.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <UtensilsCrossed className="w-8 h-8 text-[#8C7052] mx-auto" />
            <p className="font-serif-editorial text-2xl text-[#17110E]">
              No dishes match your filters
            </p>
            <p className="text-xs text-[#8C7052]">
              Adjust your search or click “Add New Dish” to create one.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#17110E] text-[#D8C5A8] text-[10px] uppercase tracking-[0.2em]">
                  <th className="py-3.5 px-4">Dish</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Order</th>
                  <th className="py-3.5 px-4">Updated</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8C5A8]/60 text-xs">
                {paginatedItems.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-white/70 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3 min-w-[220px]">
                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#EFE4D2] border border-[#D8C5A8] shrink-0">
                          {item.image_url ? (
                            <img
                              src={item.image_url}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[#8C7052]">
                              <UtensilsCrossed className="w-4 h-4" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-sm text-[#17110E] truncate max-w-[240px]">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-[#8C7052] truncate max-w-[240px]">
                            {item.description || item.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-[#17110E]">
                      {item.menu_categories?.name || (
                        <span className="text-[#8C7052] italic">
                          Uncategorized
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap font-semibold text-[#17110E]">
                      {formatDishPrice(item)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusBadge
                          label={item.is_available ? "Available" : "Unavailable"}
                        />
                        {item.is_featured && <StatusBadge label="Featured" />}
                        {!item.is_published && <StatusBadge label="Draft" />}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 tabular-nums text-[#8C7052]">
                      #{item.display_order}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-[#8C7052]">
                      {formatDateDisplay(item.updated_at)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => quickToggle(item, "is_featured")}
                          title={
                            item.is_featured
                              ? "Remove featured"
                              : "Feature dish"
                          }
                          className={`p-2 rounded-lg border cursor-pointer transition-colors ${
                            item.is_featured
                              ? "bg-[#C5A477]/25 border-[#C5A477] text-[#17110E]"
                              : "bg-white border-[#D8C5A8] text-[#8C7052] hover:text-[#17110E]"
                          }`}
                        >
                          <Star className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => quickToggle(item, "is_available")}
                          title={
                            item.is_available
                              ? "Mark unavailable"
                              : "Mark available"
                          }
                          className="p-2 rounded-lg bg-white border border-[#D8C5A8] text-[#8C7052] hover:text-[#17110E] cursor-pointer"
                        >
                          {item.is_available ? (
                            <Eye className="w-3.5 h-3.5 text-emerald-700" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          onClick={() => openEditModal(item)}
                          title="Edit dish"
                          className="p-2 rounded-lg bg-white border border-[#D8C5A8] text-[#17110E] hover:border-[#C5A477] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(item)}
                          title="Delete dish"
                          className="p-2 rounded-lg bg-white border border-[#D8C5A8] text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-[#D8C5A8]/60 flex items-center justify-between text-xs text-[#8C7052]">
            <span>
              Showing {(page - 1) * PAGE_SIZE + 1}–
              {Math.min(page * PAGE_SIZE, filteredItems.length)} of{" "}
              {filteredItems.length}
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1.5 rounded-lg bg-white border border-[#D8C5A8] disabled:opacity-40 cursor-pointer"
              >
                Prev
              </button>
              <span className="tabular-nums">
                Page {page} / {totalPages}
              </span>
              <button
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg bg-white border border-[#D8C5A8] disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Dish Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#090807]/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !saving && setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] rounded-2xl bg-[#FAF6EE] border border-[#D8C5A8] shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="px-6 py-4 bg-[#17110E] text-[#F4EBDD] flex items-center justify-between">
              <h2 className="font-serif-display text-xl">
                {editingItem ? `Edit Dish: ${editingItem.name}` : "Add New Dish"}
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
              className="p-6 overflow-y-auto space-y-5 text-xs"
            >
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
                    Dish Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="e.g. Classic Margherita Pizza"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8] text-[#17110E] focus:outline-none focus:border-[#C5A477]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
                    URL Slug *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setForm((p) => ({ ...p, slug: e.target.value }));
                    }}
                    placeholder="classic-margherita-pizza"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8] text-[#17110E] focus:outline-none focus:border-[#C5A477]"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
                    Category
                  </label>
                  <select
                    value={form.category_id}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, category_id: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8] text-[#17110E] focus:outline-none focus:border-[#C5A477]"
                  >
                    <option value="">Uncategorized</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
                    Numeric Price (INR)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => handlePriceChange(e.target.value)}
                    placeholder="270"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8] text-[#17110E] focus:outline-none focus:border-[#C5A477]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
                    Display Price Label
                  </label>
                  <input
                    type="text"
                    value={form.price_label}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, price_label: e.target.value }))
                    }
                    placeholder="₹270 or Dine-in Menu"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8] text-[#17110E] focus:outline-none focus:border-[#C5A477]"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
                    Highlight Badge
                  </label>
                  <input
                    type="text"
                    value={form.badge}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, badge: e.target.value }))
                    }
                    placeholder="Chef's Pick, Jain Friendly, New"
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
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                  placeholder="Describe ingredients, preparation style, and flavor notes..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8C5A8] text-[#17110E] focus:outline-none focus:border-[#C5A477]"
                />
              </div>

              <ImageUploadField
                label="Dish Photograph"
                bucket={STORAGE_BUCKETS.MENU}
                prefix="dishes"
                imageUrl={form.image_url}
                onChange={({ image_url, storage_path }) =>
                  setForm((p) => ({
                    ...p,
                    image_url,
                    storage_path: storage_path ?? p.storage_path,
                  }))
                }
              />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {[
                  { key: "is_available", label: "Available" },
                  { key: "is_published", label: "Published" },
                  { key: "is_featured", label: "Featured Dish" },
                  { key: "is_jain_available", label: "Jain Option" },
                ].map((toggle) => (
                  <label
                    key={toggle.key}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-[#D8C5A8] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={form[toggle.key]}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          [toggle.key]: e.target.checked,
                        }))
                      }
                      className="accent-[#17110E]"
                    />
                    <span className="font-medium text-[#17110E]">
                      {toggle.label}
                    </span>
                  </label>
                ))}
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
                  {saving
                    ? "Saving..."
                    : editingItem
                      ? "Save Changes"
                      : "Create Dish"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Menu Item"
        message={`Are you sure you want to permanently remove "${deleteTarget?.name}" from the menu? This immediately removes it from the public website.`}
        confirmLabel="Delete Dish"
        destructive
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
