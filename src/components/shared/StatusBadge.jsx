const STATUS_STYLES = {
  Pending: "bg-amber-100 text-amber-900 border-amber-300",
  Confirmed: "bg-emerald-100 text-emerald-900 border-emerald-300",
  Rejected: "bg-red-100 text-red-900 border-red-300",
  Completed: "bg-sky-100 text-sky-900 border-sky-300",
  Cancelled: "bg-stone-200 text-stone-700 border-stone-300",
  Available: "bg-emerald-100 text-emerald-900 border-emerald-300",
  Unavailable: "bg-stone-200 text-stone-700 border-stone-300",
  Published: "bg-emerald-100 text-emerald-900 border-emerald-300",
  Draft: "bg-stone-200 text-stone-700 border-stone-300",
  Featured: "bg-[#C5A477]/25 text-[#17110E] border-[#C5A477]",
  Unread: "bg-amber-100 text-amber-900 border-amber-300",
  Read: "bg-stone-100 text-stone-700 border-stone-300",
};

export default function StatusBadge({ label, variant }) {
  const style =
    STATUS_STYLES[variant || label] ||
    "bg-[#EFE4D2] text-[#17110E] border-[#D8C5A8]";
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${style}`}
    >
      {label}
    </span>
  );
}
