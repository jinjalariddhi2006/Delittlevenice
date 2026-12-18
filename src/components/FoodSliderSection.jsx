import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SLIDER_SHOWCASE } from "../data/restaurantData";
import { useRestaurantData } from "../context/RestaurantDataContext";
import { formatDishPrice } from "../utils/formatters";

export default function FoodSliderSection() {
  const { menuItems, categories } = useRestaurantData();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);

  const slides = useMemo(() => {
    const featured = menuItems.filter((it) => it.is_featured && it.image_url);
    if (featured.length === 0) return SLIDER_SHOWCASE;

    return featured.slice(0, 10).map((item) => {
      const cat = categories.find((c) => c.id === item.category_id);
      return {
        id: item.id,
        image: item.image_url,
        tag: item.badge || cat?.name || "Signature Plate",
        price: formatDishPrice(item),
        title: item.name,
        caption: item.description || "Prepared fresh in our pure-vegetarian kitchen.",
      };
    });
  }, [menuItems, categories]);

  const count = slides.length;
  const safeIdx = count > 0 ? index % count : 0;
  const current = slides[safeIdx];
  const nextItem = slides[(safeIdx + 1) % count];

  const paginate = useCallback(
    (dir) => {
      if (count <= 1) return;
      setDirection(dir);
      setIndex((prev) => (prev + dir + count) % count);
    },
    [count]
  );

  useEffect(() => {
    if (paused || count <= 1) return;
    const timer = setInterval(() => paginate(1), 4500);
    return () => clearInterval(timer);
  }, [paused, count, paginate]);

  const handleDragEnd = (_, info) => {
    if (info.offset.x < -55) paginate(1);
    else if (info.offset.x > 55) paginate(-1);
  };

  if (!current) return null;

  return (
    <section
      id="showcase"
      className="relative bg-[#090807] text-[#F4EBDD] py-24 sm:py-32 overflow-hidden cinema-grain border-t border-[#C5A477]/15"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
        >
          <div>
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#C5A477] mb-3">
              03 / Visual Showcase
            </p>
            <h2 className="font-serif-display text-3xl sm:text-5xl text-[#F4EBDD] leading-tight">
              Crafted Plates &{" "}
              <span className="italic font-serif-editorial font-normal text-[#C5A477]">
                Memorable Evenings
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs tracking-[0.22em] text-[#C5A477] tabular-nums">
              {String(safeIdx + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => paginate(-1)}
                className="w-11 h-11 border border-[#C5A477]/35 bg-[#17110E] hover:border-[#C5A477] hover:bg-[#221914] text-[#F4EBDD] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => paginate(1)}
                className="w-11 h-11 border border-[#C5A477]/35 bg-[#17110E] hover:border-[#C5A477] hover:bg-[#221914] text-[#F4EBDD] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Next slide"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>

        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="grid lg:grid-cols-12 gap-6 items-stretch"
        >
          <div className="lg:col-span-9 relative h-[410px] sm:h-[520px] lg:h-[560px] overflow-hidden rounded-2xl border border-[#C5A477]/22 bg-[#17110E] shadow-[0_28px_70px_rgba(0,0,0,0.65)]">
            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.div
                key={current.id}
                custom={direction}
                initial={{ opacity: 0, x: direction > 0 ? 80 : -80 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction > 0 ? -80 : 80 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.18}
                onDragEnd={handleDragEnd}
                className="absolute inset-0 cursor-grab active:cursor-grabbing group"
              >
                <img
                  src={current.image}
                  alt={current.title}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 select-none pointer-events-none"
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(9,8,7,0.12) 0%, rgba(9,8,7,0.28) 52%, rgba(9,8,7,0.92) 100%)",
                  }}
                />

                <div className="absolute top-6 right-6 pointer-events-none">
                  <span className="px-4 py-1.5 rounded-full bg-[#F4EBDD] text-[#090807] font-serif-editorial font-bold text-lg shadow-xl">
                    {current.price}
                  </span>
                </div>

                <div className="absolute bottom-6 left-6 right-6 sm:bottom-8 sm:left-8 sm:right-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 pointer-events-none">
                  <div className="max-w-xl">
                    <span className="inline-block text-[10px] uppercase tracking-[0.26em] text-[#C5A477] mb-2">
                      {current.tag}
                    </span>
                    <h3 className="font-serif-display text-2xl sm:text-3xl lg:text-4xl text-[#F4EBDD]">
                      {current.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#F4EBDD]/80 mt-2 leading-relaxed">
                      {current.caption}
                    </p>
                  </div>
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#C5A477]/85 shrink-0">
                    {paused ? "Paused" : "Auto-gliding"}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {nextItem && (
            <button
              onClick={() => paginate(1)}
              className="hidden lg:flex lg:col-span-3 relative rounded-2xl overflow-hidden border border-[#C5A477]/20 bg-[#17110E] group text-left cursor-pointer"
            >
              <img
                src={nextItem.image}
                alt={nextItem.title}
                className="w-full h-full object-cover opacity-55 group-hover:opacity-85 group-hover:scale-105 transition-all duration-700"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(9,8,7,0.35) 0%, rgba(9,8,7,0.95) 100%)",
                }}
              />
              <div className="absolute inset-x-6 bottom-7 space-y-2">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.24em] text-[#C5A477]">
                  <span>Up Next →</span>
                  <span>{nextItem.price}</span>
                </div>
                <p className="font-serif-editorial text-2xl text-[#F4EBDD] leading-snug">
                  {nextItem.title}
                </p>
                <p className="text-xs text-[#F4EBDD]/70 line-clamp-2">{nextItem.caption}</p>
              </div>
            </button>
          )}
        </div>

        <div className="mt-7 flex items-center justify-center gap-2">
          {slides.map((item, i) => {
            const active = i === safeIdx;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setDirection(i > safeIdx ? 1 : -1);
                  setIndex(i);
                }}
                aria-label={`Slide ${i + 1}: ${item.title}`}
                className={`h-[3px] transition-all duration-300 cursor-pointer ${
                  active
                    ? "w-10 bg-[#C5A477]"
                    : "w-4 bg-[#C5A477]/25 hover:bg-[#C5A477]/55"
                }`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
