import { supabase } from "./supabase/client";

export async function getDashboardAnalytics() {
  const [
    itemsRes,
    categoriesRes,
    galleryRes,
    reservationsRes,
    messagesRes,
  ] = await Promise.all([
    supabase
      .from("menu_items")
      .select("id, category_id, is_available, is_published, is_featured"),
    supabase
      .from("menu_categories")
      .select("id, name, is_enabled")
      .order("display_order", { ascending: true }),
    supabase.from("gallery_images").select("id, is_published, is_featured"),
    supabase
      .from("reservations")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  if (itemsRes.error) throw itemsRes.error;
  if (categoriesRes.error) throw categoriesRes.error;
  if (galleryRes.error) throw galleryRes.error;
  if (reservationsRes.error) throw reservationsRes.error;
  if (messagesRes.error) throw messagesRes.error;

  const items = itemsRes.data || [];
  const categories = categoriesRes.data || [];
  const gallery = galleryRes.data || [];
  const reservations = reservationsRes.data || [];
  const messages = messagesRes.data || [];

  const categoryBreakdown = categories.map((cat) => ({
    id: cat.id,
    name: cat.name,
    is_enabled: cat.is_enabled,
    count: items.filter((item) => item.category_id === cat.id).length,
  }));

  const statusCounts = {
    Pending: 0,
    Confirmed: 0,
    Rejected: 0,
    Completed: 0,
    Cancelled: 0,
  };
  for (const r of reservations) {
    if (statusCounts[r.status] !== undefined) {
      statusCounts[r.status] += 1;
    }
  }

  return {
    totals: {
      totalMenuItems: items.length,
      availableDishes: items.filter((i) => i.is_available && i.is_published).length,
      totalCategories: categories.length,
      galleryImages: gallery.length,
      newReservations: statusCounts.Pending,
      unreadMessages: messages.filter((m) => !m.is_read).length,
    },
    categoryBreakdown,
    statusCounts,
    recentReservations: reservations.slice(0, 6),
    recentMessages: messages.slice(0, 6),
  };
}
