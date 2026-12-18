import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { useRestaurantData } from "../context/RestaurantDataContext";

function wrapOffset(idx, active, total) {
  let diff = idx - active;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

export default function SignatureGallery3D() {
  const { galleryImages } = useRestaurantData();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const dragStartX = useRef(null);

  const frames = useMemo(() => {
    const featured = galleryImages.filter((g) => g.is_featured);
    const list = featured.length >= 3 ? featured : galleryImages;
    return list.map((g) => ({
      id: g.id,
      image: g.image_url,
      title: g.title,
      category: g.category,
      note: g.description || "De Little Venice Sanctuary",
    }));
  }, [galleryImages]);

  const total = frames.length;
  const safeActive = total > 0 ? active % total : 0;
  const activeFrame = frames[safeActive];

  const step = useCallback(
    (dir) => {
      if (total <= 1) return;
      setActive((prev) => (prev + dir + total) % total);
    },
    [total]
  );

  useEffect(() => {
    if (paused || expanded || total <= 1) return;
    const id = setInterval(() => step(1), 3600);
    return () => clearInterval(id);
  }, [paused, expanded, total, step]);

  const onPointerDown = (e) => {
    dragStartX.current = e.clientX;
  };

  const onPointerUp = (e) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (dx < -45) step(1);
    else if (dx > 45) step(-1);
  };

  return (
    <section
      id="gallery-3d"
      className="relative bg-[#090807] text-[#F4EBDD] py-24 sm:py-32 overflow-hidden cinema-grain"
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 65% 48% at 50% 48%, rgba(197,164,119,0.10) 0%, transparent 72%)",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
        >
          <div>
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#C5A477] mb-3">
              01 / Signature Gallery
            </p>
            <h2 className="font-serif-display text-3xl sm:text-5xl text-[#F4EBDD] leading-tight">
              Curated Frames of{" "}
              <span className="italic font-serif-editorial font-normal text-[#C5A477]">
                De Little Venice
              </span>
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-[#F4EBDD]/65 max-w-sm">
            Drag, swipe, or click any floating frame to bring a dish or dining sanctuary into
            center focus. Click the active frame to expand.
          </p>
        </motion.div>

        {total === 0 ? (
          <div className="h-[360px] flex items-center justify-center rounded-2xl border border-[#C5A477]/20 bg-[#17110E]/50">
            <p className="font-serif-editorial italic text-xl text-[#D8C5A8]">
              Loading curated gallery frames...
            </p>
          </div>
        ) : (
          <>
            <div
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onPointerDown={onPointerDown}
              onPointerUp={onPointerUp}
              className="relative h-[370px] sm:h-[460px] lg:h-[510px] w-full flex items-center justify-center select-none touch-pan-y cursor-grab active:cursor-grabbing"
              style={{ perspective: "1400px" }}
            >
              <div
                className="relative w-full h-full flex items-center justify-center"
                style={{ transformStyle: "preserve-3d" }}
              >
                {frames.map((frame, idx) => {
                  const offset = wrapOffset(idx, safeActive, total);
                  const abs = Math.abs(offset);
                  if (abs > 3) return null;

                  const isCenter = offset === 0;
                  const translateX = offset * (abs === 1 ? 215 : abs === 2 ? 385 : 515);
                  const rotateY = offset * -22;
                  const scale = isCenter ? 1 : abs === 1 ? 0.84 : abs === 2 ? 0.72 : 0.6;
                  const zIndex = 30 - abs * 6;
                  const opacity = isCenter ? 1 : abs === 1 ? 0.88 : abs === 2 ? 0.58 : 0.25;

                  return (
                    <motion.div
                      key={frame.id}
                      initial={false}
                      animate={{
                        x: translateX,
                        rotateY,
                        scale,
                        opacity,
                        zIndex,
                      }}
                      transition={{
                        type: "spring",
                        stiffness: 175,
                        damping: 26,
                      }}
                      onClick={() => {
                        if (isCenter) setExpanded(frame);
                        else setActive(idx);
                      }}
                      style={{ transformStyle: "preserve-3d", zIndex }}
                      className={`absolute w-[235px] sm:w-[295px] lg:w-[330px] aspect-[3/4] cursor-pointer overflow-hidden bg-[#17110E] transition-shadow duration-500 ${
                        isCenter ? "museum-frame-active" : "museum-frame-side"
                      }`}
                    >
                      <img
                        src={frame.image}
                        alt={frame.title}
                        draggable={false}
                        className={`w-full h-full object-cover transition-all duration-700 ${
                          isCenter ? "brightness-100 hover:scale-105" : "brightness-[0.62]"
                        }`}
                      />

                      {isCenter && (
                        <div
                          className="absolute inset-0 pointer-events-none flex flex-col justify-between p-5"
                          style={{
                            background:
                              "linear-gradient(180deg, rgba(9,8,7,0.12) 0%, transparent 45%, rgba(9,8,7,0.88) 100%)",
                          }}
                        >
                          <div className="flex justify-end">
                            <span className="w-8 h-8 rounded-full bg-[#090807]/75 border border-[#C5A477]/50 text-[#F4EBDD] flex items-center justify-center">
                              <Expand className="w-3.5 h-3.5" />
                            </span>
                          </div>
                          <div>
                            <p className="text-[10px] uppercase tracking-[0.22em] text-[#C5A477]">
                              {frame.category}
                            </p>
                            <p className="font-serif-display text-xl text-[#F4EBDD] mt-0.5">
                              {frame.title}
                            </p>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {activeFrame && (
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-6 border-t border-[#C5A477]/18 pt-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeFrame.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3 }}
                    className="text-center sm:text-left"
                  >
                    <p className="text-[10px] uppercase tracking-[0.24em] text-[#C5A477]">
                      {activeFrame.category}
                    </p>
                    <p className="font-serif-editorial italic text-xl sm:text-2xl text-[#F4EBDD] mt-0.5">
                      {activeFrame.title} —{" "}
                      <span className="not-italic text-sm font-sans text-[#F4EBDD]/70">
                        {activeFrame.note}
                      </span>
                    </p>
                  </motion.div>
                </AnimatePresence>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs tracking-[0.2em] text-[#C5A477] tabular-nums mr-2">
                    {String(safeActive + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
                  </span>
                  <button
                    onClick={() => step(-1)}
                    className="w-11 h-11 border border-[#C5A477]/35 bg-[#17110E] hover:border-[#C5A477] text-[#F4EBDD] flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Previous 3D frame"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => step(1)}
                    className="w-11 h-11 border border-[#C5A477]/35 bg-[#17110E] hover:border-[#C5A477] text-[#F4EBDD] flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Next 3D frame"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setExpanded(null)}
            className="fixed inset-0 z-50 bg-[#090807]/92 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.93, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.93, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-3xl w-full bg-[#17110E] border border-[#C5A477]/45 overflow-hidden shadow-2xl"
            >
              <button
                onClick={() => setExpanded(null)}
                className="absolute top-4 right-4 z-10 w-10 h-10 bg-[#090807]/80 border border-[#C5A477]/45 text-[#F4EBDD] flex items-center justify-center hover:bg-[#17110E] cursor-pointer"
                aria-label="Close frame"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="max-h-[72vh] bg-[#090807] flex items-center justify-center">
                <img
                  src={expanded.image}
                  alt={expanded.title}
                  className="max-h-[72vh] w-auto object-contain"
                />
              </div>
              <div className="p-6 border-t border-[#C5A477]/20">
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#C5A477]">
                  {expanded.category}
                </p>
                <h3 className="font-serif-display text-2xl text-[#F4EBDD] mt-1">
                  {expanded.title}
                </h3>
                <p className="text-sm text-[#F4EBDD]/75 mt-1.5">{expanded.note}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
