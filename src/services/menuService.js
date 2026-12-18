import { supabase } from "./supabase/client";
import {
  STORAGE_BUCKETS,
  removeStorageObjectSafely,
} from "./supabase/storageService";
import { slugify } from "../utils/formatters";

export async function getPublicMenuData() {
  const [catRes, itemRes] = await Promise.all([
    supabase
      .from("menu_categories")
      .select("*")
      .eq("is_enabled", true)
      .order("display_order", { ascending: true })
      .order("name", { ascending: true }),
    supabase
      .from("menu_items")
      .select("*")
      .eq("is_published", true)
      .eq("is_available", true)
      .order("is_featured", { ascending: false })
      .order("display_order", { ascending: true })
      .order("name", { ascending: true }),
  ]);

  if (catRes.error) throw catRes.error;
  if (itemRes.error) throw itemRes.error;

  return {
    categories: catRes.data || [],
    items: itemRes.data || [],
  };
}

export async function getAdminMenuData() {
  const [catRes, itemRes] = await Promise.all([
    supabase
      .from("menu_categories")
      .select("*")
      .order("display_order", { ascending: true })
      .order("name", { ascending: true }),
    supabase
      .from("menu_items")
      .select("*, menu_categories(id, name, slug, is_enabled)")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false }),
  ]);

  if (catRes.error) throw catRes.error;
  if (itemRes.error) throw itemRes.error;

  return {
    categories: catRes.data || [],
    items: itemRes.data || [],
  };
}

export async function createMenuItem(payload) {
  const cleanSlug =
    slugify(payload.slug || payload.name) || `dish-${Date.now()}`;
  const numericPrice =
    payload.price !== "" && payload.price !== null && payload.price !== undefined
      ? Number(payload.price)
      : null;

  const record = {
    category_id: payload.category_id || null,
    name: payload.name.trim(),
    slug: cleanSlug,
    description: (payload.description || "").trim(),
    price: Number.isNaN(numericPrice) ? null : numericPrice,
    price_label: (payload.price_label || "").trim(),
    badge: (payload.badge || "").trim(),
    image_url: (payload.image_url || "").trim(),
    storage_path: payload.storage_path || "",
    is_featured: Boolean(payload.is_featured),
    is_available: payload.is_available !== false,
    is_published: payload.is_published !== false,
    is_jain_available: payload.is_jain_available !== false,
    display_order: Number(payload.display_order) || 0,
  };

  const { data, error } = await supabase
    .from("menu_items")
    .insert(record)
    .select("*, menu_categories(id, name, slug, is_enabled)")
    .single();

  if (error) throw error;
  return data;
}

export async function updateMenuItem(id, payload) {
  const updates = {};

  if (payload.category_id !== undefined) {
    updates.category_id = payload.category_id || null;
  }
  if (payload.name !== undefined) updates.name = payload.name.trim();
  if (payload.slug !== undefined) {
    updates.slug = slugify(payload.slug || payload.name);
  }
  if (payload.description !== undefined) {
    updates.description = (payload.description || "").trim();
  }
  if (payload.price !== undefined) {
    const num =
      payload.price !== "" && payload.price !== null
        ? Number(payload.price)
        : null;
    updates.price = Number.isNaN(num) ? null : num;
  }
  if (payload.price_label !== undefined) {
    updates.price_label = (payload.price_label || "").trim();
  }
  if (payload.badge !== undefined) updates.badge = (payload.badge || "").trim();
  if (payload.image_url !== undefined) {
    updates.image_url = (payload.image_url || "").trim();
  }
  if (payload.storage_path !== undefined) {
    updates.storage_path = payload.storage_path || "";
  }
  if (payload.is_featured !== undefined) {
    updates.is_featured = Boolean(payload.is_featured);
  }
  if (payload.is_available !== undefined) {
    updates.is_available = Boolean(payload.is_available);
  }
  if (payload.is_published !== undefined) {
    updates.is_published = Boolean(payload.is_published);
  }
  if (payload.is_jain_available !== undefined) {
    updates.is_jain_available = Boolean(payload.is_jain_available);
  }
  if (payload.display_order !== undefined) {
    updates.display_order = Number(payload.display_order) || 0;
  }

  const { data, error } = await supabase
    .from("menu_items")
    .update(updates)
    .eq("id", id)
    .select("*, menu_categories(id, name, slug, is_enabled)")
    .single();

  if (error) throw error;
  return data;
}

export async function deleteMenuItem(item) {
  const { error } = await supabase.from("menu_items").delete().eq("id", item.id);
  if (error) throw error;

  if (item.storage_path) {
    await removeStorageObjectSafely(
      STORAGE_BUCKETS.MENU,
      item.storage_path,
      item.image_url,
      "menu_items",
      item.id
    );
  }
}

export async function createCategory(payload) {
  const cleanSlug =
    slugify(payload.slug || payload.name) || `category-${Date.now()}`;

  const record = {
    name: payload.name.trim(),
    slug: cleanSlug,
    subtitle: (payload.subtitle || "").trim(),
    description: (payload.description || "").trim(),
    image_url: (payload.image_url || "").trim(),
    storage_path: payload.storage_path || "",
    display_order: Number(payload.display_order) || 0,
    is_enabled: payload.is_enabled !== false,
    is_curated: payload.is_curated !== false,
  };

  const { data, error } = await supabase
    .from("menu_categories")
    .insert(record)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function updateCategory(id, payload) {
  const updates = {};
  if (payload.name !== undefined) updates.name = payload.name.trim();
  if (payload.slug !== undefined) {
    updates.slug = slugify(payload.slug || payload.name);
  }
  if (payload.subtitle !== undefined) {
    updates.subtitle = (payload.subtitle || "").trim();
  }
  if (payload.description !== undefined) {
    updates.description = (payload.description || "").trim();
  }
  if (payload.image_url !== undefined) {
    updates.image_url = (payload.image_url || "").trim();
  }
  if (payload.storage_path !== undefined) {
    updates.storage_path = payload.storage_path || "";
  }
  if (payload.display_order !== undefined) {
    updates.display_order = Number(payload.display_order) || 0;
  }
  if (payload.is_enabled !== undefined) {
    updates.is_enabled = Boolean(payload.is_enabled);
  }
  if (payload.is_curated !== undefined) {
    updates.is_curated = Boolean(payload.is_curated);
  }

  const { data, error } = await supabase
    .from("menu_categories")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function deleteCategory(category) {
  // Foreign key uses ON DELETE SET NULL so dishes remain intact as uncategorized
  const { error } = await supabase
    .from("menu_categories")
    .delete()
    .eq("id", category.id);
  if (error) throw error;

  if (category.storage_path) {
    await removeStorageObjectSafely(
      STORAGE_BUCKETS.MENU,
      category.storage_path,
      category.image_url,
      "menu_categories",
      category.id
    );
  }
}
