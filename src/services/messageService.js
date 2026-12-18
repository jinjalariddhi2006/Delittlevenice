import { supabase, requireSupabase } from "./supabase/client";

export async function createPublicMessage(payload) {
  const name = (payload.customer_name || "").trim();
  const email = (payload.email || "").trim();
  const subject = (payload.subject || "").trim();
  const message = (payload.message || "").trim();

  if (name.length < 2) {
    throw new Error("Please enter your name.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Please enter a valid email address.");
  }
  if (subject.length < 2) {
    throw new Error("Please enter a subject.");
  }
  if (message.length < 5) {
    throw new Error("Please write a message (at least 5 characters).");
  }

  // Do NOT chain .select() because public visitors cannot read contact_messages under RLS
  const client = requireSupabase();
  const { error } = await client.from("contact_messages").insert({
    customer_name: name,
    email,
    phone: (payload.phone || "").trim(),
    subject,
    message,
    is_read: false,
  });

  if (error) throw error;
}

export async function getAdminMessages() {
  const { data, error } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function setMessageReadStatus(id, isRead) {
  const { data, error } = await supabase
    .from("contact_messages")
    .update({ is_read: Boolean(isRead) })
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function deleteContactMessage(id) {
  const { error } = await supabase
    .from("contact_messages")
    .delete()
    .eq("id", id);
  if (error) throw error;
}
