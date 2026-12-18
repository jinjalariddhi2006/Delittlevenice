import { supabase } from "./supabase/client";

export async function getRestaurantSettings() {
  const { data, error } = await supabase
    .from("restaurant_settings")
    .select("*")
    .eq("singleton_key", "default")
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function updateRestaurantSettings(payload) {
  const record = {
    singleton_key: "default",
    restaurant_name: (payload.restaurant_name || "De Little Venice").trim(),
    legal_name: (payload.legal_name || "DELITTLEVENICE LLP").trim(),
    subtitle: (payload.subtitle || "").trim(),
    motto: (payload.motto || "").trim(),
    dietary_note: (payload.dietary_note || "").trim(),
    logo_url: (payload.logo_url || "/logo.jpg").trim(),
    logo_storage_path: payload.logo_storage_path || "",
    contact_number: (payload.contact_number || "").trim(),
    secondary_phone: (payload.secondary_phone || "").trim(),
    email: (payload.email || "").trim(),
    address: (payload.address || "").trim(),
    short_address: (payload.short_address || "").trim(),
    google_maps_url: (payload.google_maps_url || "").trim(),
    instagram_url: (payload.instagram_url || "").trim(),
    facebook_url: (payload.facebook_url || "").trim(),
    opening_hours: Array.isArray(payload.opening_hours)
      ? payload.opening_hours
      : [],
    homepage_heading: (payload.homepage_heading || "").trim(),
    homepage_description: (payload.homepage_description || "").trim(),
    restaurant_intro: (payload.restaurant_intro || "").trim(),
  };

  const { data, error } = await supabase
    .from("restaurant_settings")
    .upsert(record, { onConflict: "singleton_key" })
    .select("*")
    .single();

  if (error) throw error;
  return data;
}
