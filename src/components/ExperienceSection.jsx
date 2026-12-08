import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { RESTAURANT_INFO } from "../data/restaurantData";
import SplitButton from "./SplitButton";

export default function ExperienceSection() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const slowParallax = useTransform(scrollYProgress, [0, 1], [35, -35]);
  const counterParallax = useTransform(scrollYProgress, [0, 1], [-25, 25]);

  return (
    <section
      id="experience"
      ref={ref}
      className="relative bg-[#090807] text-[#F4EBDD] py-24 sm:py-32 overflow-hidden cinema-grain border-t border-[#C5A477]/15"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-16">
        {/* Heading Row */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7 }}
          className="grid lg:grid-cols-12 gap-8 items-end"
        >
          <div className="lg:col-span-7">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#C5A477] mb-3">
              05 / Restaurant Atmosphere
            </p>
            <h2 className="font-serif-display text-3xl sm:text-5xl text-[#F4EBDD] leading-tight">
              Architecture, Light &{" "}
              <span className="italic font-serif-editorial font-normal text-[#C5A477]">
                Venetian Spaces
              </span>
            </h2>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-4">
            <p className="text-sm text-[#F4EBDD]/75 leading-relaxed lg:text-right max-w-md">
              From sunlit pool gazebos and pastel European facades to crystal-chandelier halls for
              350 dining guests and 700-guest banquets.
            </p>
            <SplitButton
              label="Reserve Your Zone"
              href="#reserve"
              variant="outline"
              icon="plus"
            />
          </div>
        </motion.div>

        {/* Large Asymmetrical Editorial Photo Composition (No Repetitive Small Cards) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Large Feature Exterior & Pool Architecture */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75 }}
            className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-[#C5A477]/22 bg-[#17110E] min-h-[380px] sm:min-h-[480px] group"
          >
            <img
              src="/images/ambience/pool-gazebo-day.jpg"
              alt="Daytime poolside sunken gazebo dining pavilion"
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(9,8,7,0.08) 0%, rgba(9,8,7,0.88) 100%)",
              }}
            />
            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#C5A477]">
                  Exterior Courtyard
                </p>
                <h3 className="font-serif-display text-2xl sm:text-3xl text-[#F4EBDD] mt-1">
                  Poolside Gazebos & Open Waters
                </h3>
              </div>
              <span className="hidden sm:inline-block text-xs uppercase tracking-[0.2em] text-[#C5A477]">
                350+ Dining Seats
              </span>
            </div>
          </motion.div>

          {/* Stacked Right Editorial Frames with Subtle Parallax */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
            <motion.div
              style={{ y: slowParallax }}
              className="relative rounded-2xl overflow-hidden border border-[#C5A477]/22 bg-[#17110E] aspect-[16/10] group"
            >
              <img
                src="/images/ambience/chandelier-banquet.jpg"
                alt="Grand chandelier indoor dining and banquet hall"
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, transparent 35%, rgba(9,8,7,0.9) 100%)",
                }}
              />
              <div className="absolute bottom-4 left-5 right-5">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#C5A477]">
                  Indoor Sanctuary
                </p>
                <p className="font-serif-editorial text-xl text-[#F4EBDD]">
                  Grand Chandelier Hall & Private Suites
                </p>
              </div>
            </motion.div>

            <motion.div
              style={{ y: counterParallax }}
              className="relative rounded-2xl overflow-hidden border border-[#C5A477]/22 bg-[#17110E] aspect-[16/10] group"
            >
              <img
                src="/images/ambience/venice-street-day.jpg"
                alt="Venice street-themed outdoor patio and European architecture"
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, transparent 35%, rgba(9,8,7,0.9) 100%)",
                }}
              />
              <div className="absolute bottom-4 left-5 right-5">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#C5A477]">
                  Via Venezia
                </p>
                <p className="font-serif-editorial text-xl text-[#F4EBDD]">
                  European Arched Promenade & Live Bakery
                </p>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Lower Wide Panoramic Band */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.75 }}
          className="grid md:grid-cols-12 gap-6 items-center rounded-2xl border border-[#C5A477]/20 bg-[#17110E]/85 overflow-hidden"
        >
          <div className="md:col-span-7 aspect-[16/9] md:aspect-auto md:h-[340px] overflow-hidden group">
            <img
              src="/images/ambience/aerial-pool-night.jpg"
              alt="Aerial night view of De Little Venice illuminated pool complex"
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </div>
          <div className="md:col-span-5 p-6 sm:p-10 space-y-4">
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#C5A477]">
              Nightfall View • {RESTAURANT_INFO.rating}★ Rated
            </p>
            <h3 className="font-serif-display text-2xl sm:text-3xl text-[#F4EBDD] leading-snug">
              An Illuminated Canal Escape in Surat
            </h3>
            <p className="text-xs sm:text-sm text-[#F4EBDD]/75 leading-relaxed">
              Rated {RESTAURANT_INFO.rating}★ across{" "}
              {RESTAURANT_INFO.totalReviews.toLocaleString()} Google reviews — designed for
              unhurried family dinners, couple evenings, and grand 700-guest celebrations.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
