import { supabase, requireSupabase } from "./supabase/client";
import { parseGuestsCount } from "../utils/formatters";

export const RESERVATION_STATUSES = [
  "Pending",
  "Confirmed",
  "Rejected",
  "Completed",
  "Cancelled",
];

export async function createPublicReservation(payload) {
  const name = (payload.customer_name || "").trim();
  const phone = (payload.phone || "").trim();
  const email = (payload.email || "").trim();

  if (name.length < 2) {
    throw new Error("Please enter your full name (at least 2 characters).");
  }
  if (phone.replace(/\D/g, "").length < 7) {
    throw new Error("Please enter a valid phone or WhatsApp number.");
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Please enter a valid email address.");
  }
  if (!payload.reservation_date) {
    throw new Error("Please select a reservation date.");
  }

  const partySize = payload.party_size || "4 Guests";
  const record = {
    customer_name: name,
    email,
    phone,
    reservation_date: payload.reservation_date,
    reservation_time: payload.reservation_time || "Dinner • 7:30 PM",
    party_size: partySize,
    guests_count: Number(payload.guests_count) || parseGuestsCount(partySize),
    dining_zone: payload.dining_zone || "Poolside Sunken Pods",
    special_requests: (payload.special_requests || "").trim(),
    is_jain_requested: Boolean(payload.is_jain_requested),
    status: "Pending",
  };

  // Do NOT chain .select() because public visitors cannot SELECT reservations under RLS
  const client = requireSupabase();
  const { error } = await client.from("reservations").insert(record);
  if (error) throw error;

  return record;
}

export async function getAdminReservations() {
  const { data, error } = await supabase
    .from("reservations")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function updateReservation(id, updates) {
  const payload = {};
  if (updates.status && RESERVATION_STATUSES.includes(updates.status)) {
    payload.status = updates.status;
  }
  if (updates.admin_notes !== undefined) {
    payload.admin_notes = (updates.admin_notes || "").trim();
  }

  const { data, error } = await supabase
    .from("reservations")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function deleteReservation(id) {
  const { error } = await supabase.from("reservations").delete().eq("id", id);
  if (error) throw error;
}
