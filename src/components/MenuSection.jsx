import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CURATED_CATEGORIES, CURATED_MENU } from "../data/menuData";
import SplitButton from "./SplitButton";

export default function MenuSection({ onOpenFullMenu }) {
  const [activeCat, setActiveCat] = useState("starters");

  const activeCategoryObj =
    CURATED_CATEGORIES.find((c) => c.id === activeCat) || CURATED_CATEGORIES[0];
  const dishes = CURATED_MENU[activeCat] || [];

  return (
    <section
      id="menu"
      className="relative bg-[#17110E] text-[#F4EBDD] py-24 sm:py-32 overflow-hidden cinema-grain"
    >
      {/* Subtle golden atmospheric glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 0%, rgba(197,164,119,0.11) 0%, transparent 55%)",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75 }}
          className="text-center max-w-2xl mx-auto mb-14"
        >
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#C5A477] mb-3">
            04 / La Carta • Curated Menu
          </p>
          <h2 className="font-serif-display text-3xl sm:text-5xl lg:text-[3.4rem] text-[#F4EBDD] leading-tight">
            Curated{" "}
            <span className="italic font-serif-editorial font-normal text-[#C5A477]">
              Signature Courses
            </span>
          </h2>
          <div className="flex items-center justify-center gap-4 my-5" aria-hidden="true">
            <span className="h-px w-16 bg-[#C5A477]/35" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#C5A477]" />
            <span className="h-px w-16 bg-[#C5A477]/35" />
          </div>
          <p className="text-sm sm:text-base text-[#D8C5A8]/85 leading-relaxed">
            A handpicked tasting across our kitchen — prepared 100% pure vegetarian with verified
            house rates. Explore the complete ledger anytime below.
          </p>
        </motion.div>

        {/* Category Switcher */}
        <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-12 border-b border-[#C5A477]/18">
          {CURATED_CATEGORIES.map((cat) => {
            const active = cat.id === activeCat;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCat(cat.id)}
                className={`relative px-5 py-3 text-xs uppercase tracking-[0.18em] whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? "text-[#F4EBDD] font-medium"
                    : "text-[#D8C5A8]/65 hover:text-[#F4EBDD]"
                }`}
              >
                {cat.label}
                {active && (
                  <motion.span
                    layoutId="curatedMenuUnderline"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    className="absolute left-2 right-2 -bottom-px h-[2px] bg-[#C5A477] shadow-[0_0_12px_rgba(197,164,119,0.8)]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Category Subheading */}
        <div className="flex items-baseline justify-between mb-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#C5A477]">
              {activeCategoryObj.subtitle}
            </p>
            <h3 className="font-serif-editorial italic text-2xl sm:text-3xl text-[#F4EBDD] mt-1">
              {activeCategoryObj.label}
            </h3>
          </div>
          <span className="text-xs text-[#D8C5A8]/70 uppercase tracking-[0.18em]">
            {dishes.length} Featured
          </span>
        </div>

        {/* Curated Food Cards Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCat}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className={`grid gap-6 ${
              dishes.length === 3
                ? "grid-cols-1 md:grid-cols-3"
                : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
            }`}
          >
            {dishes.map((dish, idx) => (
              <motion.article
                key={dish.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: idx * 0.07 }}
                className="group relative rounded-2xl overflow-hidden bg-[#0B0908]/85 border border-[#C5A477]/18 hover:border-[#C5A477]/75 transition-all duration-500 shadow-[0_20px_50px_rgba(0,0,0,0.45)] hover:shadow-[0_22px_55px_rgba(197,164,119,0.12)] flex flex-col"
              >
                {/* Dish Photography */}
                <div className="relative aspect-[4/3] overflow-hidden bg-[#17110E]">
                  <img
                    src={dish.image}
                    alt={dish.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                  />
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(11,9,8,0.12) 0%, rgba(11,9,8,0.68) 100%)",
                    }}
                  />

                  {/* Subtle Tag & Price Overlay */}
                  <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-[#0B0908]/75 backdrop-blur-sm border border-[#C5A477]/30 text-[10px] uppercase tracking-[0.16em] text-[#D8C5A8]">
                      {dish.badge}
                    </span>
                  </div>

                  <div className="absolute bottom-3.5 right-3.5">
                    <span className="px-3 py-1 rounded-full bg-[#F4EBDD] text-[#0B0908] font-serif-editorial font-bold text-base shadow-lg">
                      {dish.price}
                    </span>
                  </div>
                </div>

                {/* Dish Copy */}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h4 className="font-serif-display text-xl text-[#F4EBDD] group-hover:text-[#C5A477] transition-colors leading-snug">
                      {dish.name}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#D8C5A8]/80 mt-2 leading-relaxed">
                      {dish.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#C5A477]/15 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#C5A477]/85">
                    <span>Pure Veg</span>
                    <span className="group-hover:translate-x-1 transition-transform duration-300">
                      {dish.price}
                    </span>
                  </div>
                </div>
              </motion.article>
            ))}
          </motion.div>
        </AnimatePresence>

        {/* View Full Menu CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-14 flex flex-col sm:flex-row items-center justify-center gap-5"
        >
          <SplitButton
            label="View Full Menu"
            onClick={onOpenFullMenu}
            variant="cream"
            icon="arrow"
          />
          <span className="text-xs text-[#D8C5A8]/70 tracking-wide">
            Includes complete verified Sizzlers, Kathiyawadi, Lunch Thalis & Breads
          </span>
        </motion.div>
      </div>
    </section>
  );
}
