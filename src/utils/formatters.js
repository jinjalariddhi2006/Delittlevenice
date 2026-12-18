export function slugify(text = "") {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function formatDishPrice(item) {
  if (!item) return "";
  if (item.price_label && item.price_label.trim()) return item.price_label.trim();
  if (item.price !== null && item.price !== undefined && item.price !== "") {
    const num = Number(item.price);
    if (!Number.isNaN(num)) {
      return Number.isInteger(num) ? `₹${num}` : `₹${num.toFixed(2)}`;
    }
  }
  return "Dine-in Menu";
}

export function formatDateDisplay(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTimeDisplay(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function parseGuestsCount(partySizeText = "") {
  const match = String(partySizeText).match(/\d+/);
  if (!match) return 2;
  const val = parseInt(match[0], 10);
  return Number.isNaN(val) || val < 1 ? 2 : val;
}

export function formatInstagramHandle(url = "", fallback = "@delittlevenice") {
  const raw = String(url || "").trim();
  if (!raw) return fallback;
  const match = raw.match(/instagram\.com\/([^/?#]+)/i);
  if (match && match[1]) {
    const handle = match[1].replace(/^@+/, "");
    return `@${handle}`;
  }
  return fallback;
}
