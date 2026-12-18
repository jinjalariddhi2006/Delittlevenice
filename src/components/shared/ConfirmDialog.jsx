import { AlertTriangle, X } from "lucide-react";

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#090807]/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-[#FAF6EE] border border-[#D8C5A8] text-[#17110E] shadow-2xl overflow-hidden"
      >
        <div className="px-6 py-4 bg-[#17110E] text-[#F4EBDD] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <AlertTriangle
              className={`w-4 h-4 ${
                destructive ? "text-red-400" : "text-[#C5A477]"
              }`}
            />
            <h3 className="font-serif-display text-lg">{title}</h3>
          </div>
          <button
            onClick={onCancel}
            disabled={loading}
            className="text-[#D8C5A8]/70 hover:text-[#F4EBDD] cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-sm text-[#17110E]/80 leading-relaxed">{message}</p>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="px-4 py-2 rounded-xl border border-[#D8C5A8] text-xs font-medium uppercase tracking-wider text-[#17110E]/80 hover:bg-[#EFE4D2] cursor-pointer disabled:opacity-50"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className={`px-5 py-2 rounded-xl text-xs font-medium uppercase tracking-wider cursor-pointer disabled:opacity-50 ${
                destructive
                  ? "bg-red-700 text-white hover:bg-red-800"
                  : "bg-[#17110E] text-[#F4EBDD] hover:bg-[#2A201B]"
              }`}
            >
              {loading ? "Processing..." : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
