import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import SplitButton from "./SplitButton";
import { useRestaurantData } from "../context/RestaurantDataContext";

export default function Hero() {
  const { settings } = useRestaurantData();
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.12]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 75]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  const heading = settings.homepage_heading || "Where Every Meal Becomes a Memory.";
  const words = heading.trim().split(/\s+/);
  const splitIdx = Math.max(1, Math.ceil(words.length / 2));
  const topLine = words.slice(0, splitIdx).join(" ");
  const bottomLine = words.slice(splitIdx).join(" ");

  const hours = Array.isArray(settings.opening_hours)
    ? settings.opening_hours
    : [];

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative min-h-screen flex flex-col justify-between overflow-hidden bg-[#090807] cinema-grain"
    >
      {/* Full-Screen Restaurant Background with Subtle Parallax */}
      <motion.div
        style={{ y: bgY, scale: bgScale }}
        className="absolute inset-0 pointer-events-none"
      >
        <img
          src="/images/ambience/floating-pods-night.jpg"
          alt="De Little Venice illuminated poolside dining sanctuary"
          className="w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(9,8,7,0.84) 0%, rgba(9,8,7,0.45) 38%, rgba(23,17,14,0.68) 72%, rgba(9,8,7,0.98) 100%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 65% 48%, rgba(197,164,119,0.18) 0%, transparent 55%)",
          }}
        />
      </motion.div>

      {/* Main Content */}
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 pt-36 sm:pt-44 pb-16 flex-1 flex flex-col justify-between"
      >
        <div className="grid lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8 space-y-6">
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.12 }}
              className="text-[11px] uppercase tracking-[0.28em] text-[#C5A477]"
            >
              {settings.dietary_note || "Pure Vegetarian"} • Laskana, Surat
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif-display text-4xl sm:text-6xl lg:text-7xl xl:text-[4.8rem] text-[#F4EBDD] leading-[1.06] tracking-[-0.015em]"
            >
              {topLine}{" "}
              {bottomLine && (
                <span className="block italic font-serif-editorial font-normal text-[#C5A477] mt-1">
                  {bottomLine}
                </span>
              )}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.38 }}
              className="text-sm sm:text-base lg:text-lg text-[#F4EBDD]/80 max-w-xl leading-relaxed"
            >
              {settings.homepage_description}
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.48 }}
            className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-3.5"
          >
            <SplitButton
              label="Explore Menu"
              href="#menu"
              variant="cream"
              icon="arrow"
            />
            <SplitButton
              label="Reserve a Table"
              href="#reserve"
              variant="outline"
              icon="plus"
            />
          </motion.div>
        </div>

        {/* Bottom Metadata & Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.65 }}
          className="pt-14 flex items-center justify-between gap-6 border-t border-[#C5A477]/20"
        >
          <div className="flex flex-wrap items-center gap-6 text-[11px] uppercase tracking-[0.2em] text-[#F4EBDD]/70">
            {hours.slice(0, 2).map((h, i) => (
              <span key={i} className="inline-flex items-center gap-6">
                <span>
                  {h.label}: {h.time}
                </span>
                <span className="hidden sm:inline text-[#C5A477]">•</span>
              </span>
            ))}
            <span className="hidden md:inline">
              {settings.rating || 4.3}★ ({Number(settings.total_reviews || 2145).toLocaleString()} Google Reviews)
            </span>
          </div>

          <a
            href="#gallery-3d"
            className="inline-flex items-center gap-3 text-[10px] uppercase tracking-[0.26em] text-[#C5A477] hover:text-[#F4EBDD] transition-colors"
          >
            <span className="hidden sm:inline">Scroll</span>
            <span className="w-5 h-8 rounded-full border border-[#C5A477]/50 flex justify-center pt-1.5">
              <motion.span
                animate={{ y: [0, 9, 0], opacity: [1, 0.3, 1] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                className="w-1 h-1.5 rounded-full bg-[#C5A477]"
              />
            </span>
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}
