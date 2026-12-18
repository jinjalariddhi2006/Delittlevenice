import { useState, useMemo } from "react";
import { Search, Sparkles, BookOpen, LayoutGrid } from "lucide-react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import MenuBook from "../../components/MenuBook";
import { useRestaurantData } from "../../context/RestaurantDataContext";
import { formatDishPrice } from "../../utils/formatters";

export default function MenuPage() {
  const { categories, menuItems, settings, loading } = useRestaurantData();
  const [viewMode, setViewMode] = useState("book");
  const [activeCat, setActiveCat] = useState("all");
  const [query, setQuery] = useState("");
  const [featuredOnly, setFeaturedOnly] = useState(false);

  const visibleSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    const targetCats =
      activeCat === "all"
        ? categories
        : categories.filter((c) => c.id === activeCat);

    return targetCats
      .map((cat) => {
        const items = menuItems.filter((item) => {
          if (item.category_id !== cat.id) return false;
          if (featuredOnly && !item.is_featured) return false;
          if (!q) return true;
          return (
            item.name.toLowerCase().includes(q) ||
            (item.description || "").toLowerCase().includes(q) ||
            cat.name.toLowerCase().includes(q)
          );
        });
        return { category: cat, items };
      })
      .filter((sec) => sec.items.length > 0);
  }, [categories, menuItems, activeCat, query, featuredOnly]);

  const effectiveViewMode =
    query.trim() || featuredOnly || activeCat !== "all" ? "catalog" : viewMode;

  return (
    <div className="min-h-screen bg-[#090807] text-[#F4EBDD] flex flex-col cinema-grain">
      <Navbar />

      <main className="flex-1 pt-32 pb-24 px-4 sm:px-8 max-w-7xl w-full mx-auto space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#C5A477]">
            La Carta • 100% Pure Vegetarian
          </p>
          <h1 className="font-serif-display text-4xl sm:text-6xl text-[#F4EBDD]">
            Complete{" "}
            <span className="italic font-serif-editorial font-normal text-[#C5A477]">
              Menu Book
            </span>
          </h1>
          <p className="text-sm text-[#D8C5A8]/80">
            Flip through every chapter of our live kitchen menu, or switch to
            quick search to filter by dish, category, or Chef’s Featured picks.
          </p>

          {/* View Mode Switcher */}
          <div className="pt-2 inline-flex items-center p-1 rounded-full bg-[#17110E] border border-[#C5A477]/25">
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setFeaturedOnly(false);
                setActiveCat("all");
                setViewMode("book");
              }}
              className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs uppercase tracking-[0.16em] transition-all cursor-pointer ${
                effectiveViewMode === "book"
                  ? "bg-[#C5A477] text-[#090807] font-semibold"
                  : "text-[#D8C5A8]/75 hover:text-[#F4EBDD]"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Book View</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("catalog")}
              className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs uppercase tracking-[0.16em] transition-all cursor-pointer ${
                effectiveViewMode === "catalog"
                  ? "bg-[#C5A477] text-[#090807] font-semibold"
                  : "text-[#D8C5A8]/75 hover:text-[#F4EBDD]"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Search & Grid</span>
            </button>
          </div>
        </div>

        {effectiveViewMode === "book" ? (
          <MenuBook
            categories={categories}
            menuItems={menuItems}
            settings={settings}
            loading={loading}
            onOpenFullMenu={() => setViewMode("catalog")}
          />
        ) : (
          <>
            {/* Search & Filter Bar */}
            <div className="rounded-2xl bg-[#17110E]/90 border border-[#C5A477]/25 p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#C5A477] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search pizzas, pastas, sizzlers, paneer..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#090807] border border-[#C5A477]/25 text-xs text-[#F4EBDD] placeholder:text-[#D8C5A8]/45 focus:outline-none focus:border-[#C5A477]"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setFeaturedOnly((v) => !v)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs uppercase tracking-wider cursor-pointer transition-colors ${
                    featuredOnly
                      ? "bg-[#C5A477] text-[#090807] border-[#C5A477] font-medium"
                      : "bg-[#090807] text-[#D8C5A8] border-[#C5A477]/25 hover:border-[#C5A477]"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Chef’s Featured</span>
                </button>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                <button
                  type="button"
                  onClick={() => setActiveCat("all")}
                  className={`px-4 py-2 rounded-xl text-xs uppercase tracking-[0.16em] whitespace-nowrap cursor-pointer transition-colors ${
                    activeCat === "all"
                      ? "bg-[#C5A477] text-[#090807] font-medium"
                      : "bg-[#090807]/70 text-[#D8C5A8]/75 border border-[#C5A477]/20 hover:text-[#F4EBDD]"
                  }`}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCat(cat.id)}
                    className={`px-4 py-2 rounded-xl text-xs uppercase tracking-[0.16em] whitespace-nowrap cursor-pointer transition-colors ${
                      activeCat === cat.id
                        ? "bg-[#C5A477] text-[#090807] font-medium"
                        : "bg-[#090807]/70 text-[#D8C5A8]/75 border border-[#C5A477]/20 hover:text-[#F4EBDD]"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Dishes */}
            {loading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                {[1, 2, 3, 4, 5, 6].map((k) => (
                  <div
                    key={k}
                    className="h-72 rounded-2xl bg-[#17110E]/70 border border-[#C5A477]/15"
                  />
                ))}
              </div>
            ) : visibleSections.length === 0 ? (
              <div className="py-20 text-center space-y-2">
                <p className="font-serif-editorial italic text-2xl text-[#D8C5A8]">
                  No dishes matched your current filter.
                </p>
              </div>
            ) : (
              <div className="space-y-14">
                {visibleSections.map(({ category, items }) => (
                  <section key={category.id} className="space-y-6">
                    <div className="flex items-baseline justify-between border-b border-[#C5A477]/25 pb-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.24em] text-[#C5A477]">
                          {category.subtitle || "Kitchen Selection"}
                        </p>
                        <h2 className="font-serif-display text-2xl sm:text-3xl text-[#F4EBDD] mt-0.5">
                          {category.name}
                        </h2>
                      </div>
                      <span className="text-xs text-[#D8C5A8]/70">
                        {items.length} items
                      </span>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {items.map((dish) => {
                        const priceStr = formatDishPrice(dish);
                        return (
                          <article
                            key={dish.id}
                            className="rounded-2xl overflow-hidden bg-[#17110E]/85 border border-[#C5A477]/20 hover:border-[#C5A477]/65 transition-all flex flex-col"
                          >
                            <div className="relative aspect-[16/10] bg-[#090807] overflow-hidden">
                              {dish.image_url && (
                                <img
                                  src={dish.image_url}
                                  alt={dish.name}
                                  loading="lazy"
                                  className="w-full h-full object-cover"
                                />
                              )}
                              {(dish.badge || dish.is_featured) && (
                                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#090807]/80 border border-[#C5A477]/35 text-[10px] uppercase tracking-wider text-[#D8C5A8]">
                                  {dish.badge || "Featured"}
                                </span>
                              )}
                              <span className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-[#F4EBDD] text-[#090807] font-serif-editorial font-bold text-base">
                                {priceStr}
                              </span>
                            </div>
                            <div className="p-5 flex-1 flex flex-col justify-between space-y-2">
                              <div>
                                <h3 className="font-serif-display text-lg text-[#F4EBDD]">
                                  {dish.name}
                                </h3>
                                <p className="text-xs text-[#D8C5A8]/80 mt-1.5 leading-relaxed">
                                  {dish.description}
                                </p>
                              </div>
                              <p className="text-[10px] uppercase tracking-[0.2em] text-[#C5A477]/80 pt-2">
                                {dish.is_jain_available
                                  ? "Pure Veg • Jain Option"
                                  : "Pure Veg"}
                              </p>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
