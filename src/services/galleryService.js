import { supabase } from "./supabase/client";
import {
  STORAGE_BUCKETS,
  removeStorageObjectSafely,
} from "./supabase/storageService";

export const GALLERY_CATEGORIES = [
  "Food",
  "Ambience",
  "Interior",
  "Exterior",
  "Dining Experience",
];

export async function getPublicGalleryImages() {
  const { data, error } = await supabase
    .from("gallery_images")
    .select("*")
    .eq("is_published", true)
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getAdminGalleryImages() {
  const { data, error } = await supabase
    .from("gallery_images")
    .select("*")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function createGalleryImage(payload) {
  const record = {
    title: payload.title.trim(),
    description: (payload.description || "").trim(),
    category: GALLERY_CATEGORIES.includes(payload.category)
      ? payload.category
      : "Ambience",
    image_url: payload.image_url.trim(),
    storage_path: payload.storage_path || "",
    is_featured: Boolean(payload.is_featured),
    is_published: payload.is_published !== false,
    display_order: Number(payload.display_order) || 0,
  };

  const { data, error } = await supabase
    .from("gallery_images")
    .insert(record)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function updateGalleryImage(id, payload) {
  const updates = {};
  if (payload.title !== undefined) updates.title = payload.title.trim();
  if (payload.description !== undefined) {
    updates.description = (payload.description || "").trim();
  }
  if (payload.category !== undefined && GALLERY_CATEGORIES.includes(payload.category)) {
    updates.category = payload.category;
  }
  if (payload.image_url !== undefined) updates.image_url = payload.image_url.trim();
  if (payload.storage_path !== undefined) updates.storage_path = payload.storage_path || "";
  if (payload.is_featured !== undefined) updates.is_featured = Boolean(payload.is_featured);
  if (payload.is_published !== undefined) updates.is_published = Boolean(payload.is_published);
  if (payload.display_order !== undefined) {
    updates.display_order = Number(payload.display_order) || 0;
  }

  const { data, error } = await supabase
    .from("gallery_images")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function deleteGalleryImage(image) {
  const { error } = await supabase
    .from("gallery_images")
    .delete()
    .eq("id", image.id);
  if (error) throw error;

  let storageResult = { removed: false };
  if (image.storage_path) {
    storageResult = await removeStorageObjectSafely(
      STORAGE_BUCKETS.GALLERY,
      image.storage_path,
      image.image_url,
      "gallery_images",
      image.id
    );
  }
  return storageResult;
}
