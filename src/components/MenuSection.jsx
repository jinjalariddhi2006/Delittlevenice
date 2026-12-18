import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import SplitButton from "./SplitButton";
import MenuBook from "./MenuBook";
import { useRestaurantData } from "../context/RestaurantDataContext";

export default function MenuSection({ onOpenFullMenu }) {
  const { categories, menuItems, settings, loading } = useRestaurantData();
  const [bookScope, setBookScope] = useState("curated");

  const curatedCategories = useMemo(() => {
    const curated = categories.filter((c) => c.is_curated);
    return curated.length > 0 ? curated : categories.slice(0, 6);
  }, [categories]);

  const activeCategories =
    bookScope === "all" ? categories : curatedCategories;

  const hasExtendedCategories = categories.length > curatedCategories.length;

  return (
    <section
      id="menu"
      className="relative bg-[#17110E] text-[#F4EBDD] py-24 sm:py-32 overflow-hidden cinema-grain"
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 0%, rgba(197,164,119,0.12) 0%, transparent 58%)",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75 }}
          className="text-center max-w-2xl mx-auto mb-10"
        >
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#C5A477] mb-3">
            04 / La Carta • Interactive Menu Book
          </p>
          <h2 className="font-serif-display text-3xl sm:text-5xl lg:text-[3.4rem] text-[#F4EBDD] leading-tight">
            Curated{" "}
            <span className="italic font-serif-editorial font-normal text-[#C5A477]">
              Signature Courses
            </span>
          </h2>
          <div
            className="flex items-center justify-center gap-4 my-5"
            aria-hidden="true"
          >
            <span className="h-px w-16 bg-[#C5A477]/35" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#C5A477]" />
            <span className="h-px w-16 bg-[#C5A477]/35" />
          </div>
          <p className="text-sm sm:text-base text-[#D8C5A8]/85 leading-relaxed">
            Flip through our house menu book — prepared 100% pure vegetarian
            with verified kitchen rates and Jain options across every chapter.
          </p>

          {hasExtendedCategories && (
            <div className="mt-6 inline-flex items-center p-1 rounded-full bg-[#0B0908]/80 border border-[#C5A477]/25">
              <button
                type="button"
                onClick={() => setBookScope("curated")}
                className={`px-4 py-1.5 rounded-full text-[11px] uppercase tracking-[0.16em] transition-all cursor-pointer ${
                  bookScope === "curated"
                    ? "bg-[#C5A477] text-[#0B0908] font-semibold"
                    : "text-[#D8C5A8]/75 hover:text-[#F4EBDD]"
                }`}
              >
                Signature Book
              </button>
              <button
                type="button"
                onClick={() => setBookScope("all")}
                className={`px-4 py-1.5 rounded-full text-[11px] uppercase tracking-[0.16em] transition-all cursor-pointer ${
                  bookScope === "all"
                    ? "bg-[#C5A477] text-[#0B0908] font-semibold"
                    : "text-[#D8C5A8]/75 hover:text-[#F4EBDD]"
                }`}
              >
                Complete Kitchen Book
              </button>
            </div>
          )}
        </motion.div>

        {/* Interactive Book-Type Menu */}
        <MenuBook
          categories={activeCategories}
          menuItems={menuItems}
          settings={settings}
          loading={loading}
          onOpenFullMenu={onOpenFullMenu}
        />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-14 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <SplitButton
            label="Search Full Ledger"
            onClick={onOpenFullMenu}
            variant="cream"
            icon="arrow"
          />
          <Link to="/menu">
            <SplitButton
              label="Open Dedicated Menu Page"
              variant="outline"
              icon="arrow"
            />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
