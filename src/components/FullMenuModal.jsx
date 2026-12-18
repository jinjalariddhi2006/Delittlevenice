import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Search, BookOpen, List } from "lucide-react";
import { useRestaurantData } from "../context/RestaurantDataContext";
import { formatDishPrice } from "../utils/formatters";
import MenuBook from "./MenuBook";

export default function FullMenuModal({ isOpen, onClose }) {
  const { categories, menuItems, settings, loading } = useRestaurantData();
  const [query, setQuery] = useState("");
  const [modalMode, setModalMode] = useState("book");

  const sections = useMemo(() => {
    return categories
      .map((cat) => ({
        id: cat.id,
        section: cat.name,
        items: menuItems.filter((it) => it.category_id === cat.id),
      }))
      .filter((sec) => sec.items.length > 0);
  }, [categories, menuItems]);

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sections;
    return sections
      .map((sec) => ({
        ...sec,
        items: sec.items.filter(
          (it) =>
            it.name.toLowerCase().includes(q) ||
            (it.description || "").toLowerCase().includes(q) ||
            sec.section.toLowerCase().includes(q)
        ),
      }))
      .filter((sec) => sec.items.length > 0);
  }, [sections, query]);

  const showSearchList = query.trim().length > 0 || modalMode === "list";

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#0B0908]/92 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-6xl max-h-[92vh] rounded-2xl bg-[#17110E] border border-[#C5A477]/35 shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="px-5 sm:px-7 py-4 border-b border-[#C5A477]/20 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#0B0908]/80">
              <div>
                <p className="text-[10px] uppercase tracking-[0.26em] text-[#C5A477]">
                  Verified Printed Menu • Pure Vegetarian
                </p>
                <h3 className="font-serif-display text-2xl sm:text-3xl text-[#F4EBDD] mt-0.5">
                  De Little Venice Full Menu
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center p-0.5 rounded-full bg-[#17110E] border border-[#C5A477]/25">
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setModalMode("book");
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] uppercase tracking-wider cursor-pointer transition-colors ${
                      !showSearchList
                        ? "bg-[#C5A477] text-[#0B0908] font-semibold"
                        : "text-[#D8C5A8]/75 hover:text-[#F4EBDD]"
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Book</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalMode("list")}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] uppercase tracking-wider cursor-pointer transition-colors ${
                      showSearchList
                        ? "bg-[#C5A477] text-[#0B0908] font-semibold"
                        : "text-[#D8C5A8]/75 hover:text-[#F4EBDD]"
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    <span>Ledger</span>
                  </button>
                </div>

                <div className="relative flex-1 min-w-[200px] sm:w-60">
                  <Search className="w-4 h-4 text-[#C5A477] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search dish..."
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#17110E] border border-[#C5A477]/30 text-xs text-[#F4EBDD] placeholder:text-[#D8C5A8]/45 focus:outline-none focus:border-[#C5A477]"
                  />
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-10 h-10 rounded-lg border border-[#C5A477]/35 flex items-center justify-center text-[#F4EBDD] hover:bg-[#241B16] cursor-pointer"
                  aria-label="Close full menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-7">
              {!showSearchList ? (
                <MenuBook
                  categories={categories}
                  menuItems={menuItems}
                  settings={settings}
                  loading={loading}
                  compact
                  onOpenFullMenu={() => setModalMode("list")}
                />
              ) : filteredSections.length === 0 ? (
                <p className="text-center py-12 font-serif-editorial italic text-2xl text-[#D8C5A8]">
                  No menu items matched “{query}”.
                </p>
              ) : (
                <div className="space-y-10">
                  {filteredSections.map((sec) => (
                    <div key={sec.id} className="space-y-4">
                      <div className="flex items-baseline justify-between gap-4 border-b border-[#C5A477]/25 pb-2">
                        <h4 className="font-serif-display text-xl sm:text-2xl text-[#C5A477]">
                          {sec.section}
                        </h4>
                        <span className="text-[10px] uppercase tracking-[0.22em] text-[#D8C5A8]/65 shrink-0">
                          Rates in INR
                        </span>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-x-8 gap-y-4">
                        {sec.items.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-start justify-between gap-4 border-b border-[#C5A477]/10 pb-3"
                          >
                            <div className="min-w-0">
                              <p className="font-serif-editorial text-lg text-[#F4EBDD] leading-snug">
                                {item.name}
                              </p>
                              <p className="text-xs text-[#D8C5A8]/70 mt-0.5 leading-relaxed">
                                {item.description}
                              </p>
                            </div>
                            <span className="font-serif-editorial font-semibold text-lg text-[#C5A477] shrink-0 whitespace-nowrap">
                              {formatDishPrice(item)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
