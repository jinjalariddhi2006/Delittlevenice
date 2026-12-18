import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { Star, ChevronLeft, ChevronRight } from "lucide-react";

function wrapOffset(idx, active, total) {
  let diff = idx - active;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

function StarRow({ rating }) {
  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-3.5 h-3.5 ${
            star <= rating
              ? "fill-[#C5A477] text-[#C5A477]"
              : "text-[#C5A477]/25"
          }`}
        />
      ))}
    </div>
  );
}

export default function ReviewSpotlightCarousel({
  reviews = [],
  fadeColor = "#17110E",
}) {
  const [active, setActive] = useState(1);
  const [paused, setPaused] = useState(false);
  const dragStartX = useRef(null);

  const total = reviews.length;
  const safeActive = total > 0 ? active % total : 0;

  const step = useCallback(
    (dir) => {
      if (total <= 1) return;
      setActive((prev) => (prev + dir + total) % total);
    },
    [total]
  );

  useEffect(() => {
    if (paused || total <= 1) return;
    const id = setInterval(() => step(1), 3600);
    return () => clearInterval(id);
  }, [paused, total, step]);

  const onPointerDown = (e) => {
    dragStartX.current = e.clientX;
  };

  const onPointerUp = (e) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (dx < -42) step(1);
    else if (dx > 42) step(-1);
  };

  if (total === 0) return null;

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative w-full select-none"
    >
      {/* Left & Right Soft Edge Fades */}
      <div
        className="hidden sm:block absolute inset-y-0 left-0 w-24 lg:w-36 z-30 pointer-events-none"
        style={{
          background: `linear-gradient(90deg, ${fadeColor} 0%, transparent 100%)`,
        }}
      />
      <div
        className="hidden sm:block absolute inset-y-0 right-0 w-24 lg:w-36 z-30 pointer-events-none"
        style={{
          background: `linear-gradient(270deg, ${fadeColor} 0%, transparent 100%)`,
        }}
      />

      {/* Horizontal Center-Spotlight Track */}
      <div
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        className="relative h-[300px] sm:h-[320px] w-full flex items-center justify-center overflow-hidden touch-pan-y cursor-grab active:cursor-grabbing"
      >
        {reviews.map((review, idx) => {
          const offset = wrapOffset(idx, safeActive, total);
          const abs = Math.abs(offset);
          if (abs > 2) return null;

          const isCenter = offset === 0;
          const cardSpacing = 415;
          const translateX = offset * cardSpacing;
          const scale = isCenter ? 1.04 : abs === 1 ? 0.91 : 0.85;
          const opacity = isCenter ? 1 : abs === 1 ? 0.72 : 0.34;
          const zIndex = isCenter ? 20 : abs === 1 ? 10 : 5;

          return (
            <motion.article
              key={review.id}
              initial={false}
              animate={{
                x: translateX,
                scale,
                opacity,
              }}
              transition={{
                type: "spring",
                stiffness: 220,
                damping: 26,
                mass: 0.9,
              }}
              style={{ zIndex }}
              onClick={() => {
                if (!isCenter) setActive(idx);
              }}
              className={`absolute w-[310px] sm:w-[400px] lg:w-[430px] rounded-md bg-[#0B0908]/95 border px-6 py-6 sm:px-7 sm:py-7 flex flex-col justify-between min-h-[235px] sm:min-h-[248px] transition-colors duration-300 ${
                isCenter
                  ? "border-[#C5A477]/40 border-t-2 border-t-[#C5A477] shadow-[0_26px_65px_rgba(0,0,0,0.75)]"
                  : "border-[#C5A477]/20 border-t-2 border-t-[#8C7052]/60 shadow-[0_14px_35px_rgba(0,0,0,0.45)] cursor-pointer hover:border-[#C5A477]/45"
              }`}
            >
              <div>
                {/* Top Index & Stars */}
                <div className="flex items-center justify-between gap-3 mb-5">
                  <span className="font-mono text-[11px] tracking-[0.2em] text-[#C5A477]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <StarRow rating={review.rating} />
                </div>

                {/* Review Quote */}
                <p
                  className={`font-serif-editorial italic leading-relaxed ${
                    isCenter
                      ? "text-[17px] sm:text-[19px] text-[#F4EBDD]"
                      : "text-[15px] sm:text-[16px] text-[#D8C5A8]/85 line-clamp-3"
                  }`}
                >
                  “{review.reviewText}”
                </p>
              </div>

              {/* Footer Metadata */}
              <div className="pt-4 mt-5 border-t border-[#C5A477]/15 flex items-center justify-between gap-3 text-[11px] sm:text-xs">
                <span className="font-medium text-[#F4EBDD] truncate">
                  {review.reviewerName}
                </span>
                <span className="text-[#D8C5A8]/65 shrink-0">
                  {review.publishedAt} •{" "}
                  {review.verifiedGoogle ? "Google Review" : review.zone}
                </span>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Subtle Controls */}
      <div className="mt-4 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Previous review"
          className="w-8 h-8 rounded-full border border-[#C5A477]/35 bg-[#0B0908]/80 hover:border-[#C5A477] text-[#F4EBDD] flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 text-[#C5A477]" />
        </button>

        <div className="flex items-center gap-1.5">
          {reviews.map((r, idx) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setActive(idx)}
              aria-label={`Select review ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                idx === safeActive
                  ? "w-6 bg-[#C5A477]"
                  : "w-1.5 bg-[#C5A477]/30 hover:bg-[#C5A477]/65"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Next review"
          className="w-8 h-8 rounded-full border border-[#C5A477]/35 bg-[#0B0908]/80 hover:border-[#C5A477] text-[#F4EBDD] flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4 text-[#C5A477]" />
        </button>
      </div>
    </div>
  );
}
