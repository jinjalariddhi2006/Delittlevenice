import { supabase } from "./client";
import { slugify } from "../../utils/formatters";

export const STORAGE_BUCKETS = {
  MENU: "menu-images",
  GALLERY: "restaurant-gallery",
  ASSETS: "restaurant-assets",
};

const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateImageFile(file) {
  if (!file) {
    return "Please select an image file.";
  }
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return "Invalid file format. Allowed formats: JPEG, PNG, WEBP, or AVIF.";
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return "Image exceeds the 5 MB size limit. Please upload a compressed image.";
  }
  return null;
}

export async function uploadImageToBucket(bucket, file, prefix = "upload") {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const base = slugify(file.name.replace(/\.[^.]+$/, "")) || "image";
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const path = `${prefix}/${base}-${uniqueSuffix}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    throw new Error(uploadError.message || "Failed to upload image.");
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return {
    publicUrl: data.publicUrl,
    storagePath: path,
  };
}

export async function isImageReferencedElsewhere(imageUrl, excludeTable, excludeId) {
  if (!imageUrl) return false;

  const checks = [
    { table: "menu_items", col: "image_url" },
    { table: "menu_categories", col: "image_url" },
    { table: "gallery_images", col: "image_url" },
    { table: "restaurant_settings", col: "logo_url" },
  ];

  for (const chk of checks) {
    let query = supabase.from(chk.table).select("id").eq(chk.col, imageUrl);
    if (chk.table === excludeTable && excludeId) {
      query = query.neq("id", excludeId);
    }
    const { data, error } = await query.limit(1);
    if (!error && data && data.length > 0) {
      return true;
    }
  }
  return false;
}

export async function removeStorageObjectSafely(
  bucket,
  storagePath,
  imageUrl,
  excludeTable,
  excludeId
) {
  if (!storagePath) return { removed: false, reason: "no_storage_path" };

  const stillReferenced = await isImageReferencedElsewhere(
    imageUrl,
    excludeTable,
    excludeId
  );
  if (stillReferenced) {
    return { removed: false, reason: "referenced_elsewhere" };
  }

  const { error } = await supabase.storage.from(bucket).remove([storagePath]);
  if (error) {
    return { removed: false, reason: error.message };
  }
  return { removed: true };
}
