import { Plus, ArrowRight } from "lucide-react";

export default function SplitButton({
  label,
  href,
  onClick,
  variant = "cream",
  icon = "arrow",
  className = "",
  type,
  disabled = false,
}) {
  const Icon = icon === "plus" ? Plus : ArrowRight;

  const baseStyles =
    variant === "cream"
      ? "bg-[#F4EBDD] text-[#0B0908] hover:bg-[#E7D8C2] border border-[#F4EBDD]"
      : "bg-[#17110E]/75 text-[#F4EBDD] hover:bg-[#241B16] border border-[#C5A477]/45 backdrop-blur-sm";

  const dividerColor =
    variant === "cream" ? "border-[#0B0908]/20" : "border-[#C5A477]/35";

  const content = (
    <span className="inline-flex items-stretch">
      <span className="px-5 py-3 text-[11px] font-medium uppercase tracking-[0.18em] flex items-center">
        {label}
      </span>
      <span
        className={`w-11 border-l ${dividerColor} flex items-center justify-center transition-transform duration-300 group-hover:translate-x-0.5`}
      >
        <Icon className="w-4 h-4" />
      </span>
    </span>
  );

  if (href) {
    return (
      <a
        href={href}
        onClick={onClick}
        className={`group inline-flex items-stretch transition-all duration-300 shadow-[0_12px_30px_rgba(0,0,0,0.4)] cursor-pointer ${baseStyles} ${className}`}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type={type || "button"}
      disabled={disabled}
      onClick={onClick}
      className={`group inline-flex items-stretch transition-all duration-300 shadow-[0_12px_30px_rgba(0,0,0,0.4)] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${baseStyles} ${className}`}
    >
      {content}
    </button>
  );
}
