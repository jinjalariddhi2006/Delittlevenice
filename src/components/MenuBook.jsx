import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Sparkles,
  RotateCcw,
  X,
  Eye,
} from "lucide-react";
import { formatDishPrice } from "../utils/formatters";

const ITEMS_PER_PAGE = 4;

const FOOTER_QUOTES = [
  "Crafted 100% pure vegetarian beside tranquil waters.",
  "Hand-stretched crusts & slow-simmered sauces daily.",
  "Jain-friendly preparations available on request.",
  "Surat born, Venetian inspired — unhurried dining.",
  "From clay-oven tandoors to sizzling cast-iron plates.",
  "Zero-proof craft mocktails poured fresh poolside.",
];

function buildBookPages(categories, menuItems) {
  const pages = [];
  let sectionNumber = 0;

  categories.forEach((cat) => {
    const items = menuItems.filter((item) => item.category_id === cat.id);
    if (items.length === 0) return;

    sectionNumber += 1;
    const totalChunks = Math.ceil(items.length / ITEMS_PER_PAGE);

    for (let i = 0; i < totalChunks; i += 1) {
      const slice = items.slice(i * ITEMS_PER_PAGE, (i + 1) * ITEMS_PER_PAGE);
      pages.push({
        key: `${cat.id}-p${i + 1}`,
        categoryId: cat.id,
        sectionNumber,
        categoryName: cat.name,
        subtitle: cat.subtitle || "House Selection",
        description: cat.description || "",
        categoryImage: cat.image_url || "",
        isContinuation: i > 0,
        partLabel: totalChunks > 1 ? `Part ${i + 1}/${totalChunks}` : null,
        items: slice,
        pageNumber: pages.length + 1,
      });
    }
  });

  return pages;
}

function CoverLeftPage({ settings, compact = false }) {
  const restaurantName = settings?.restaurant_name || "De Little Venice";
  const dietaryNote = settings?.dietary_note || "100% Pure Vegetarian";
  const introText =
    settings?.restaurant_intro ||
    "Beside Gabani Farm on the Laskana–Kamrej highway, De Little Venice is Gujarat’s first water-themed dining sanctuary — where circular sunken pods rest inside shimmering pools beneath Venetian arches.";

  const highlights = [
    "Poolside sunken pods & underwater glass aquatics",
    "Hand-stretched 9\" oven crusts, sizzlers & royal curries",
    "100% Pure Vegetarian • Jain kitchen available",
  ];

  return (
    <div
      className={`h-full flex flex-col justify-between select-none ${
        compact ? "p-6 sm:p-8" : "p-7 sm:p-10 lg:p-12"
      }`}
    >
      <div className={compact ? "space-y-4" : "space-y-6"}>
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EFE5D3] border border-[#C5A477]/45 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B4E2A]">
          <Sparkles className="w-3.5 h-3.5 text-[#A4753E]" />
          <span>{dietaryNote}</span>
        </div>

        <h3
          className={`font-serif-display font-bold text-[#17110E] leading-[1.12] tracking-tight ${
            compact
              ? "text-2xl sm:text-3xl"
              : "text-3xl sm:text-4xl lg:text-[2.5rem]"
          }`}
        >
          A water-themed dining sanctuary.
        </h3>

        <p className="text-sm sm:text-[15px] text-[#554537] leading-relaxed">
          {introText}
        </p>

        <ul className="space-y-2.5 pt-1">
          {highlights.map((line) => (
            <li
              key={line}
              className="flex items-start gap-3 text-xs sm:text-sm text-[#2A1F18] font-medium"
            >
              <span
                className="w-2 h-2 rounded-full bg-[#B48347] mt-1.5 shrink-0"
                aria-hidden="true"
              />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="pt-5 border-t border-[#17110E]/12 flex items-center justify-between text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#7D6C5B]">
        <span>{restaurantName} • Surat</span>
        <span>Est. 2023</span>
      </div>
    </div>
  );
}

function CoverRightPage({ settings, onOpenBook, compact = false }) {
  const motto = settings?.motto || "SURAT BORN. VENICE INSPIRED.";
  const logoUrl = settings?.logo_url || "/logo.jpg";
  const restaurantName = settings?.restaurant_name || "De Little Venice";

  return (
    <div
      className={`h-full flex flex-col ${
        compact ? "p-4 sm:p-6" : "p-5 sm:p-7 lg:p-8"
      }`}
    >
      <div className="relative flex-1 rounded-xl border border-[#17110E]/18 px-6 py-7 sm:px-8 sm:py-9 flex flex-col items-center justify-between text-center">
        {/* Corner book rivets */}
        <span className="absolute top-2.5 left-2.5 w-1.5 h-1.5 rounded-full bg-[#8C7052]/55" />
        <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 rounded-full bg-[#8C7052]/55" />
        <span className="absolute bottom-2.5 left-2.5 w-1.5 h-1.5 rounded-full bg-[#8C7052]/55" />
        <span className="absolute bottom-2.5 right-2.5 w-1.5 h-1.5 rounded-full bg-[#8C7052]/55" />

        <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A4753E]">
          {motto}
        </p>

        {/* Circular Crest Emblem */}
        <div className="relative my-3 flex flex-col items-center">
          <div
            className={`rounded-full p-1.5 bg-white shadow-[0_12px_30px_rgba(23,17,14,0.12)] border border-[#C5A477]/50 ${
              compact ? "w-28 h-28 sm:w-32 sm:h-32" : "w-32 h-32 sm:w-40 sm:h-40"
            }`}
          >
            <img
              src={logoUrl}
              alt={`${restaurantName} Emblem`}
              className="w-full h-full rounded-full object-cover"
            />
          </div>
          <div className="-mt-4 px-4 py-1.5 rounded-full bg-[#17110E] text-[#F4EBDD] shadow-md border border-[#C5A477]/45">
            <p className="text-[9px] font-semibold uppercase tracking-[0.22em] leading-tight">
              Pure Vegetarian
            </p>
            <p className="text-[8px] uppercase tracking-[0.2em] text-[#C5A477] leading-tight">
              Jain Available
            </p>
          </div>
        </div>

        {/* Cover Title & Open CTA */}
        <div className="space-y-2">
          <h3
            className={`font-serif-display font-bold tracking-[0.04em] text-[#17110E] uppercase leading-none ${
              compact
                ? "text-2xl sm:text-3xl"
                : "text-3xl sm:text-4xl lg:text-[2.6rem]"
            }`}
          >
            Our Menu
          </h3>
          <p className="font-serif-editorial italic text-base sm:text-lg text-[#5A493A]">
            A little book of Venetian comfort.
          </p>
          <div className="w-16 h-px bg-[#C5A477]/70 mx-auto my-2.5" />
        </div>

        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={onOpenBook}
            className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#17110E] text-[#F4EBDD] hover:bg-[#2A1F18] border border-[#C5A477]/45 text-xs sm:text-sm font-medium tracking-wide shadow-[0_10px_25px_rgba(23,17,14,0.22)] transition-all duration-300 cursor-pointer group"
          >
            <BookOpen className="w-4 h-4 text-[#C5A477]" />
            <span>Open Menu Book</span>
            <ChevronRight className="w-4 h-4 text-[#C5A477] transition-transform duration-300 group-hover:translate-x-0.5" />
          </button>

          <p className="text-[10px] sm:text-[11px] font-mono text-[#8A7968]">
            Press right arrow key or swipe to flip pages
          </p>
        </div>
      </div>
    </div>
  );
}

function DishDetailModal({ selected, onClose }) {
  const dish = selected?.dish;
  const imageSrc = dish?.image_url || selected?.fallbackImage || "";
  const displayPrice = dish ? formatDishPrice(dish) : "";
  const tag =
    dish?.badge || (dish?.is_featured ? "Chef's Pick" : "House Special");

  return (
    <AnimatePresence>
      {dish && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[70] bg-[#090807]/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl overflow-hidden bg-[#17110E] border border-[#C5A477]/40 shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
          >
            {/* Dish Image */}
            <div className="relative aspect-[16/10] bg-[#0B0908] overflow-hidden">
              {imageSrc ? (
                <img
                  src={imageSrc}
                  alt={dish.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs uppercase tracking-[0.25em] text-[#C5A477]/60">
                  De Little Venice
                </div>
              )}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(9,8,7,0.25) 0%, rgba(9,8,7,0.75) 100%)",
                }}
              />

              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#090807]/80 backdrop-blur-sm border border-[#C5A477]/35 text-[10px] uppercase tracking-[0.18em] text-[#D8C5A8]">
                {tag}
              </span>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close dish details"
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#090807]/80 hover:bg-[#C5A477] text-[#F4EBDD] hover:text-[#090807] border border-[#C5A477]/40 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="absolute bottom-4 right-4">
                <span className="px-4 py-1.5 rounded-full bg-[#F4EBDD] text-[#090807] font-serif-editorial font-bold text-lg shadow-lg">
                  {displayPrice}
                </span>
              </div>
            </div>

            {/* Dish Details & Price */}
            <div className="p-6 sm:p-7 space-y-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#C5A477]">
                  {selected.categoryName} • {selected.subtitle}
                </p>
                <div className="flex items-baseline justify-between gap-4 mt-1.5">
                  <h4 className="font-serif-display text-2xl sm:text-3xl text-[#F4EBDD] leading-snug">
                    {dish.name}
                  </h4>
                  <span className="font-serif-editorial font-bold text-xl text-[#C5A477] shrink-0">
                    {displayPrice}
                  </span>
                </div>
              </div>

              <p className="text-sm text-[#D8C5A8]/85 leading-relaxed">
                {dish.description ||
                  "Prepared fresh to order in our 100% pure-vegetarian kitchen."}
              </p>

              <div className="pt-4 border-t border-[#C5A477]/18 flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] uppercase tracking-[0.18em] text-[#C5A477]">
                  {dish.is_jain_available
                    ? "100% Pure Veg • Jain Option Available"
                    : "100% Pure Vegetarian"}
                </span>

                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-full bg-[#090807] hover:bg-[#C5A477] text-[#F4EBDD] hover:text-[#090807] border border-[#C5A477]/35 text-xs uppercase tracking-[0.16em] transition-colors cursor-pointer"
                >
                  Back to Menu
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function MenuDishPage({
  page,
  side,
  restaurantName,
  compact = false,
  onSelectDish,
}) {
  const quote =
    FOOTER_QUOTES[(page.pageNumber - 1) % FOOTER_QUOTES.length];
  const isLeft = side === "left";

  return (
    <div
      className={`h-full flex flex-col justify-between ${
        compact ? "p-5 sm:p-7" : "p-6 sm:p-9 lg:p-11"
      }`}
    >
      <div>
        {/* Page Header */}
        <div className="flex items-center justify-between gap-3 text-[10px] sm:text-[11px] uppercase tracking-[0.2em] mb-3.5">
          <span className="font-semibold text-[#A4753E] truncate">
            {String(page.sectionNumber).padStart(2, "0")} • {page.subtitle}
          </span>
          <span className="text-[#8A7968] shrink-0 hidden sm:inline">
            {isLeft ? restaurantName : "Laskana, Surat"}
          </span>
        </div>

        {/* Category Title */}
        <div className={compact ? "mb-4" : "mb-6"}>
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <h3
              className={`font-serif-display font-bold text-[#17110E] leading-tight ${
                compact
                  ? "text-xl sm:text-2xl"
                  : "text-2xl sm:text-[1.75rem] lg:text-[1.95rem]"
              }`}
            >
              {page.categoryName}
            </h3>
            {page.partLabel && (
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#8C7052] font-medium">
                ({page.partLabel})
              </span>
            )}
          </div>
          <p className="font-serif-editorial italic text-sm sm:text-base text-[#5C4B3B] mt-0.5">
            {page.description || page.subtitle}
          </p>
        </div>

        {/* Dishes List */}
        <div className={compact ? "space-y-3.5" : "space-y-5"}>
          {page.items.map((dish) => {
            const displayPrice = formatDishPrice(dish);
            const tag =
              dish.badge || (dish.is_featured ? "Chef's Pick" : "House Special");

            return (
              <article
                key={dish.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectDish && onSelectDish(dish, page)}
                onKeyDown={(e) => {
                  if (
                    onSelectDish &&
                    (e.key === "Enter" || e.key === " ")
                  ) {
                    e.preventDefault();
                    onSelectDish(dish, page);
                  }
                }}
                className="group rounded-xl -mx-2.5 px-2.5 py-2 hover:bg-[#EFE5D3]/65 transition-colors cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#A4753E]"
              >
                <div className="flex items-baseline gap-2.5">
                  <h4 className="font-serif-display text-[15px] sm:text-[16.5px] font-bold text-[#17110E] group-hover:text-[#8C5E2A] transition-colors leading-snug">
                    {dish.name}
                  </h4>
                  <span
                    className="flex-1 border-b border-dotted border-[#8C7052]/40 min-w-[14px] -translate-y-1"
                    aria-hidden="true"
                  />
                  <span className="font-mono sm:font-sans text-[13px] sm:text-[15px] font-semibold text-[#A4753E] whitespace-nowrap shrink-0">
                    {displayPrice}
                  </span>
                </div>

                {dish.description && (
                  <p className="text-xs sm:text-[13px] text-[#554537] leading-relaxed mt-1 line-clamp-2">
                    {dish.description}
                  </p>
                )}

                <div className="flex items-center justify-between gap-2 mt-1.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#EFE5D3] border border-[#C5A477]/40 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#3B2E24]">
                      {tag}
                    </span>
                    <span className="text-[11px] text-[#7D6C5B]">
                      • {dish.is_jain_available ? "Jain Option" : "Pure Veg"}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.14em] text-[#A4753E] opacity-75 group-hover:opacity-100 transition-opacity">
                    <Eye className="w-3 h-3" />
                    <span>Photo</span>
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Page Footer */}
      <div className="pt-3.5 mt-4 border-t border-[#17110E]/12 flex items-center justify-between gap-4 text-[11px]">
        {isLeft ? (
          <>
            <span className="font-serif-editorial italic text-[#7D6C5B] truncate">
              {quote}
            </span>
            <span className="font-mono text-[#17110E] font-medium tracking-widest shrink-0">
              • {page.pageNumber} •
            </span>
          </>
        ) : (
          <>
            <span className="font-mono text-[#17110E] font-medium tracking-widest shrink-0">
              • {page.pageNumber} •
            </span>
            <span className="font-serif-editorial italic text-[#7D6C5B] truncate text-right">
              {quote}
            </span>
          </>
        )}
      </div>
    </div>
  );
}

function BackCoverPage({ settings, onReturnCover, onOpenFullMenu, compact = false }) {
  const hours = Array.isArray(settings?.opening_hours)
    ? settings.opening_hours
    : [];

  return (
    <div
      className={`h-full flex flex-col justify-between text-center ${
        compact ? "p-5 sm:p-7" : "p-6 sm:p-9 lg:p-11"
      }`}
    >
      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[#8A7968]">
        <span>Finis • La Carta</span>
        <span>De Little Venice</span>
      </div>

      <div className="my-auto py-4 space-y-4 max-w-sm mx-auto">
        <p className="text-[10px] uppercase tracking-[0.26em] text-[#A4753E] font-semibold">
          Thank You For Dining With Us
        </p>
        <h3 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#17110E]">
          Every Plate Prepared Fresh to Order
        </h3>
        <p className="font-serif-editorial italic text-base text-[#5A493A] leading-relaxed">
          All dishes are crafted in our 100% pure-vegetarian kitchen. Kindly inform
          your server for Jain preparations or celebration tables.
        </p>

        {hours.length > 0 && (
          <div className="pt-1 space-y-1 text-xs text-[#554537]">
            {hours.slice(0, 2).map((h, idx) => (
              <p key={idx}>
                <span className="font-semibold text-[#17110E]">{h.label}:</span>{" "}
                {h.time}
              </p>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onReturnCover}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#EFE5D3] hover:bg-[#E5D7BF] border border-[#C5A477]/50 text-xs font-medium text-[#17110E] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#8C5E2A]" />
            <span>Back to Cover</span>
          </button>

          {onOpenFullMenu && (
            <button
              type="button"
              onClick={onOpenFullMenu}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#17110E] hover:bg-[#2A1F18] text-xs font-medium text-[#F4EBDD] transition-colors cursor-pointer"
            >
              <span>Search Full Ledger</span>
            </button>
          )}
        </div>
      </div>

      <div className="pt-3.5 border-t border-[#17110E]/12 text-[10px] uppercase tracking-[0.2em] text-[#7D6C5B]">
        {settings?.short_address || "Near Gabani Farm, Laskana–Kamrej Hwy, Surat"}
      </div>
    </div>
  );
}

export default function MenuBook({
  categories = [],
  menuItems = [],
  settings = {},
  loading = false,
  onOpenFullMenu,
  compact = false,
}) {
  const restaurantName = settings?.restaurant_name || "De Little Venice";

  const pages = useMemo(
    () => buildBookPages(categories, menuItems),
    [categories, menuItems]
  );

  const spreads = useMemo(() => {
    const list = [{ id: "cover", type: "cover" }];
    for (let i = 0; i < pages.length; i += 2) {
      list.push({
        id: `spread-${i}`,
        type: "pages",
        left: pages[i],
        right: pages[i + 1] || null,
      });
    }
    return list;
  }, [pages]);

  const mobileSequence = useMemo(() => {
    const seq = [
      { id: "m-cover", type: "cover-right" },
      { id: "m-intro", type: "cover-left" },
      ...pages.map((p) => ({ id: p.key, type: "dish", page: p })),
    ];
    if (pages.length > 0) {
      seq.push({ id: "m-back", type: "back" });
    }
    return seq;
  }, [pages]);

  const [rawSpreadIndex, setSpreadIndex] = useState(0);
  const [rawMobileIndex, setMobileIndex] = useState(0);
  const [flipState, setFlipState] = useState(null);
  const [mobileFlip, setMobileFlip] = useState({ dir: 1, key: 0 });
  const [selectedDish, setSelectedDish] = useState(null);
  const flipCounterRef = useRef(0);
  const touchStartX = useRef(null);

  const spreadIndex = rawSpreadIndex < spreads.length ? rawSpreadIndex : 0;
  const mobileIndex =
    rawMobileIndex < mobileSequence.length ? rawMobileIndex : 0;

  const categoryChapters = useMemo(() => {
    const seen = new Set();
    const chapters = [];
    pages.forEach((p, idx) => {
      if (!seen.has(p.categoryId)) {
        seen.add(p.categoryId);
        chapters.push({
          categoryId: p.categoryId,
          name: p.categoryName,
          spreadIdx: Math.floor(idx / 2) + 1,
          mobileIdx: idx + 2,
        });
      }
    });
    return chapters;
  }, [pages]);

  const goSpread = useCallback(
    (nextIdx) => {
      if (nextIdx < 0 || nextIdx >= spreads.length || nextIdx === spreadIndex) {
        return;
      }
      const dir = nextIdx > spreadIndex ? 1 : -1;
      flipCounterRef.current += 1;
      setFlipState({
        from: spreadIndex,
        to: nextIdx,
        dir,
        key: flipCounterRef.current,
      });
      setSpreadIndex(nextIdx);
      if (nextIdx === 0) {
        setMobileIndex(0);
      } else {
        setMobileIndex(
          Math.min((nextIdx - 1) * 2 + 2, mobileSequence.length - 1)
        );
      }
    },
    [spreadIndex, spreads.length, mobileSequence.length]
  );

  const goMobile = useCallback(
    (nextIdx) => {
      if (
        nextIdx < 0 ||
        nextIdx >= mobileSequence.length ||
        nextIdx === mobileIndex
      ) {
        return;
      }
      const dir = nextIdx > mobileIndex ? 1 : -1;
      flipCounterRef.current += 1;
      setMobileFlip({ dir, key: flipCounterRef.current });
      setMobileIndex(nextIdx);
      if (nextIdx <= 1) {
        setSpreadIndex(0);
      } else {
        setSpreadIndex(Math.floor((nextIdx - 2) / 2) + 1);
      }
    },
    [mobileIndex, mobileSequence.length]
  );

  const handleSelectDish = useCallback((dish, pageMeta) => {
    setSelectedDish({
      dish,
      categoryName: pageMeta.categoryName,
      subtitle: pageMeta.subtitle,
      fallbackImage: pageMeta.categoryImage,
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (selectedDish) {
        if (e.key === "Escape") {
          setSelectedDish(null);
        }
        return;
      }
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (e.key === "ArrowRight") {
        if (window.innerWidth >= 768) {
          goSpread(spreadIndex + 1);
        } else {
          goMobile(mobileIndex + 1);
        }
      } else if (e.key === "ArrowLeft") {
        if (window.innerWidth >= 768) {
          goSpread(spreadIndex - 1);
        } else {
          goMobile(mobileIndex - 1);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goSpread, goMobile, spreadIndex, mobileIndex, selectedDish]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e, isMobile) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(deltaX) < 42) return;
    if (deltaX < 0) {
      if (isMobile) goMobile(mobileIndex + 1);
      else goSpread(spreadIndex + 1);
    } else {
      if (isMobile) goMobile(mobileIndex - 1);
      else goSpread(spreadIndex - 1);
    }
  };

  const renderSpreadHalf = useCallback(
    (spread, side) => {
      if (!spread) return null;
      if (spread.type === "cover") {
        return side === "left" ? (
          <CoverLeftPage settings={settings} compact={compact} />
        ) : (
          <CoverRightPage
            settings={settings}
            onOpenBook={() => goSpread(1)}
            compact={compact}
          />
        );
      }
      if (side === "left") {
        return (
          <MenuDishPage
            page={spread.left}
            side="left"
            restaurantName={restaurantName}
            compact={compact}
            onSelectDish={handleSelectDish}
          />
        );
      }
      return spread.right ? (
        <MenuDishPage
          page={spread.right}
          side="right"
          restaurantName={restaurantName}
          compact={compact}
          onSelectDish={handleSelectDish}
        />
      ) : (
        <BackCoverPage
          settings={settings}
          onReturnCover={() => goSpread(0)}
          onOpenFullMenu={onOpenFullMenu}
          compact={compact}
        />
      );
    },
    [settings, compact, restaurantName, goSpread, onOpenFullMenu, handleSelectDish]
  );

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto rounded-[22px] bg-[#FAF4E8]/10 border border-[#C5A477]/20 h-[520px] animate-pulse" />
    );
  }

  if (pages.length === 0) {
    return (
      <div className="max-w-4xl mx-auto rounded-2xl bg-[#0B0908]/75 border border-[#C5A477]/25 py-16 px-6 text-center">
        <p className="font-serif-editorial italic text-2xl text-[#D8C5A8]">
          Our kitchen menu is currently being updated.
        </p>
      </div>
    );
  }

  const currentSpread = spreads[spreadIndex] || spreads[0];
  const currentMobileItem = mobileSequence[mobileIndex] || mobileSequence[0];
  const activeLeftCat = currentSpread.left?.categoryId;
  const activeRightCat = currentSpread.right?.categoryId;
  const activeMobileCat = currentMobileItem.page?.categoryId;

  const activeFlip =
    flipState && flipState.to === spreadIndex ? flipState : null;
  const fromSpread = activeFlip ? spreads[activeFlip.from] : null;
  const toSpread = activeFlip ? spreads[activeFlip.to] : null;

  const baseLeftSpread = activeFlip
    ? activeFlip.dir === 1
      ? fromSpread
      : toSpread
    : currentSpread;

  const baseRightSpread = activeFlip
    ? activeFlip.dir === 1
      ? toSpread
      : fromSpread
    : currentSpread;

  const desktopHeightClass = compact
    ? "min-h-[490px] lg:min-h-[520px]"
    : "min-h-[600px] lg:min-h-[630px]";

  const mobilePageVariants = {
    enter: (dir) => ({
      opacity: 0,
      rotateY: dir > 0 ? 48 : -48,
      x: dir > 0 ? 22 : -22,
      scale: 0.98,
    }),
    center: {
      opacity: 1,
      rotateY: 0,
      x: 0,
      scale: 1,
    },
    exit: (dir) => ({
      opacity: 0,
      rotateY: dir > 0 ? -48 : 48,
      x: dir > 0 ? -22 : 22,
      scale: 0.98,
    }),
  };

  return (
    <div className={compact ? "space-y-5" : "space-y-8"}>
      {/* Chapter Quick-Jump Strip */}
      <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto no-scrollbar pb-1.5">
        <button
          type="button"
          onClick={() => {
            if (window.innerWidth >= 768) {
              goSpread(0);
            } else {
              goMobile(0);
            }
          }}
          className={`px-4 py-1.5 rounded-full text-[11px] uppercase tracking-[0.18em] whitespace-nowrap transition-all cursor-pointer border ${
            spreadIndex === 0
              ? "bg-[#F4EBDD] text-[#0B0908] border-[#F4EBDD] font-semibold shadow-md"
              : "bg-[#0B0908]/60 text-[#D8C5A8]/75 border-[#C5A477]/25 hover:border-[#C5A477] hover:text-[#F4EBDD]"
          }`}
        >
          Book Cover
        </button>

        {categoryChapters.map((chap) => {
          const isDesktopActive =
            spreadIndex > 0 &&
            (activeLeftCat === chap.categoryId ||
              activeRightCat === chap.categoryId);
          const isMobileActive =
            mobileIndex >= 2 && activeMobileCat === chap.categoryId;

          return (
            <button
              key={chap.categoryId}
              type="button"
              onClick={() => {
                if (window.innerWidth >= 768) {
                  goSpread(chap.spreadIdx);
                } else {
                  goMobile(chap.mobileIdx);
                }
              }}
              className={`px-4 py-1.5 rounded-full text-[11px] uppercase tracking-[0.18em] whitespace-nowrap transition-all cursor-pointer border ${
                isMobileActive
                  ? "bg-[#C5A477] text-[#0B0908] border-[#C5A477] font-semibold shadow-[0_0_16px_rgba(197,164,119,0.35)] md:bg-[#0B0908]/60 md:text-[#D8C5A8]/75 md:border-[#C5A477]/25 md:font-normal md:shadow-none"
                  : "bg-[#0B0908]/60 text-[#D8C5A8]/75 border-[#C5A477]/25 hover:border-[#C5A477] hover:text-[#F4EBDD]"
              } ${
                isDesktopActive
                  ? "md:!bg-[#C5A477] md:!text-[#0B0908] md:!border-[#C5A477] md:!font-semibold md:!shadow-[0_0_16px_rgba(197,164,119,0.35)]"
                  : ""
              }`}
            >
              {chap.name}
            </button>
          );
        })}
      </div>

      {/* DESKTOP & TABLET: Two-Page 3D Flip Book */}
      <div className="hidden md:block relative max-w-[1080px] mx-auto px-7 lg:px-10">
        {/* Left Floating Arrow */}
        <button
          type="button"
          onClick={() => goSpread(spreadIndex - 1)}
          disabled={spreadIndex === 0}
          aria-label="Previous menu spread"
          className={`absolute left-0 top-1/2 -translate-y-1/2 z-40 w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 shadow-[0_10px_28px_rgba(0,0,0,0.45)] border ${
            spreadIndex === 0
              ? "opacity-0 pointer-events-none scale-90"
              : "bg-[#F4EBDD] text-[#17110E] border-[#C5A477]/50 hover:bg-[#C5A477] hover:scale-105 cursor-pointer"
          }`}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Right Floating Arrow */}
        <button
          type="button"
          onClick={() => goSpread(spreadIndex + 1)}
          disabled={spreadIndex >= spreads.length - 1}
          aria-label="Next menu spread"
          className={`absolute right-0 top-1/2 -translate-y-1/2 z-40 w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 shadow-[0_10px_28px_rgba(0,0,0,0.45)] border ${
            spreadIndex >= spreads.length - 1
              ? "opacity-0 pointer-events-none scale-90"
              : "bg-[#F4EBDD] text-[#17110E] border-[#C5A477]/50 hover:bg-[#C5A477] hover:scale-105 cursor-pointer"
          }`}
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Book Outer Hardcover & Stacked Page Edges */}
        <div
          className="relative mx-auto"
          onTouchStart={handleTouchStart}
          onTouchEnd={(e) => handleTouchEnd(e, false)}
        >
          <div className="relative rounded-[22px] bg-[#E3D5BD] p-[3px] shadow-[0_36px_90px_rgba(0,0,0,0.75),0_0_0_1px_rgba(197,164,119,0.28)]">
            {/* Stacked page edges left */}
            <div
              className="absolute top-2 bottom-2 -left-2 w-2.5 rounded-l-lg bg-gradient-to-r from-[#C8B79C] via-[#DFD1B9] to-[#EFE5D3] border-l border-[#8C7052]/30 pointer-events-none"
              aria-hidden="true"
            />
            {/* Stacked page edges right */}
            <div
              className="absolute top-2 bottom-2 -right-2 w-2.5 rounded-r-lg bg-gradient-to-l from-[#C8B79C] via-[#DFD1B9] to-[#EFE5D3] border-r border-[#8C7052]/30 pointer-events-none"
              aria-hidden="true"
            />

            {/* Main Open Parchment Canvas */}
            <div
              className={`relative rounded-[19px] bg-[#FAF4E8] overflow-hidden border border-[#C5A477]/35 ${desktopHeightClass}`}
              style={{ perspective: "2200px" }}
            >
              {/* Subtle warm paper vignette */}
              <div
                className="absolute inset-0 pointer-events-none z-10"
                style={{
                  background:
                    "radial-gradient(circle at 25% 20%, rgba(255,255,255,0.45) 0%, transparent 55%), radial-gradient(circle at 75% 80%, rgba(197,164,119,0.10) 0%, transparent 55%)",
                }}
              />

              {/* Central Book Spine Crease */}
              <div
                className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-12 pointer-events-none z-30"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(23,17,14,0) 0%, rgba(23,17,14,0.06) 36%, rgba(23,17,14,0.16) 50%, rgba(23,17,14,0.06) 64%, rgba(23,17,14,0) 100%)",
                }}
                aria-hidden="true"
              >
                <div className="h-full w-px mx-auto bg-[#17110E]/14" />
              </div>

              {/* Static Base Spread Underneath */}
              <div className={`relative z-10 grid grid-cols-2 ${desktopHeightClass}`}>
                <div className="border-r border-[#17110E]/6 bg-[#FAF4E8]">
                  {renderSpreadHalf(baseLeftSpread, "left")}
                </div>
                <div className="bg-[#FAF4E8]">
                  {renderSpreadHalf(baseRightSpread, "right")}
                </div>
              </div>

              {/* Physical 3D Turning Page Leaf */}
              {activeFlip && fromSpread && toSpread && (
                <motion.div
                  key={activeFlip.key}
                  initial={{ rotateY: 0 }}
                  animate={{
                    rotateY: activeFlip.dir === 1 ? -180 : 180,
                  }}
                  transition={{
                    duration: 0.68,
                    ease: [0.36, 0.08, 0.24, 1],
                  }}
                  onAnimationComplete={() => {
                    setFlipState((prev) =>
                      prev && prev.key === activeFlip.key ? null : prev
                    );
                  }}
                  style={{
                    transformStyle: "preserve-3d",
                    transformOrigin:
                      activeFlip.dir === 1 ? "left center" : "right center",
                  }}
                  className={`absolute inset-y-0 w-1/2 z-20 pointer-events-none ${
                    activeFlip.dir === 1 ? "left-1/2" : "left-0"
                  }`}
                >
                  {/* Front Face of Turning Leaf */}
                  <div
                    className={`absolute inset-0 bg-[#FAF4E8] overflow-hidden shadow-[-8px_0_24px_rgba(23,17,14,0.14)] ${
                      activeFlip.dir === 1
                        ? "rounded-r-[19px] border-l border-[#17110E]/10"
                        : "rounded-l-[19px] border-r border-[#17110E]/10"
                    }`}
                    style={{ backfaceVisibility: "hidden" }}
                  >
                    {activeFlip.dir === 1
                      ? renderSpreadHalf(fromSpread, "right")
                      : renderSpreadHalf(fromSpread, "left")}
                    {/* Subtle shadow sweep on leaf curl */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: [0, 0.22, 0.06] }}
                      transition={{ duration: 0.68 }}
                      className="absolute inset-0 bg-gradient-to-r from-[#17110E]/20 via-transparent to-transparent pointer-events-none"
                    />
                  </div>

                  {/* Back Face of Turning Leaf */}
                  <div
                    className={`absolute inset-0 bg-[#FAF4E8] overflow-hidden shadow-[8px_0_24px_rgba(23,17,14,0.16)] ${
                      activeFlip.dir === 1
                        ? "rounded-l-[19px] border-r border-[#17110E]/10"
                        : "rounded-r-[19px] border-l border-[#17110E]/10"
                    }`}
                    style={{
                      backfaceVisibility: "hidden",
                      transform:
                        activeFlip.dir === 1
                          ? "rotateY(180deg)"
                          : "rotateY(-180deg)",
                    }}
                  >
                    {activeFlip.dir === 1
                      ? renderSpreadHalf(toSpread, "left")
                      : renderSpreadHalf(toSpread, "right")}
                    <motion.div
                      initial={{ opacity: 0.25 }}
                      animate={{ opacity: [0.25, 0.14, 0] }}
                      transition={{ duration: 0.68 }}
                      className="absolute inset-0 bg-gradient-to-l from-[#17110E]/20 via-transparent to-transparent pointer-events-none"
                    />
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>

        {/* Spread Progress Dots & Controls */}
        <div className="mt-5 flex items-center justify-between text-xs text-[#D8C5A8]/75 px-2">
          <span className="uppercase tracking-[0.2em] text-[10px] text-[#C5A477]">
            {spreadIndex === 0
              ? "Cover Spread"
              : `Spread ${spreadIndex} of ${spreads.length - 1}`}
          </span>

          <div className="flex items-center gap-2">
            {spreads.map((sp, idx) => (
              <button
                key={sp.id}
                type="button"
                onClick={() => goSpread(idx)}
                aria-label={`Go to ${idx === 0 ? "cover" : `spread ${idx}`}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === spreadIndex
                    ? "w-7 bg-[#C5A477]"
                    : "w-2 bg-[#C5A477]/30 hover:bg-[#C5A477]/65"
                }`}
              />
            ))}
          </div>

          <span className="text-[11px] text-[#D8C5A8]/60 hidden sm:inline">
            Use ← / → keys to flip
          </span>
        </div>
      </div>

      {/* MOBILE: Single-Page 3D Flip Book */}
      <div className="md:hidden relative max-w-md mx-auto">
        <div
          className="relative rounded-[18px] bg-[#E3D5BD] p-[3px] shadow-[0_24px_60px_rgba(0,0,0,0.72)]"
          style={{ perspective: "1400px" }}
          onTouchStart={handleTouchStart}
          onTouchEnd={(e) => handleTouchEnd(e, true)}
        >
          <div className="relative rounded-[16px] bg-[#FAF4E8] min-h-[520px] overflow-hidden border border-[#C5A477]/35">
            <AnimatePresence mode="wait" custom={mobileFlip.dir}>
              <motion.div
                key={currentMobileItem.id}
                custom={mobileFlip.dir}
                variants={mobilePageVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.36, ease: [0.28, 0.72, 0.24, 1] }}
                style={{
                  transformOrigin:
                    mobileFlip.dir > 0 ? "left center" : "right center",
                }}
                className="min-h-[520px] flex flex-col"
              >
                {currentMobileItem.type === "cover-right" && (
                  <CoverRightPage
                    settings={settings}
                    onOpenBook={() => goMobile(1)}
                    compact={compact}
                  />
                )}
                {currentMobileItem.type === "cover-left" && (
                  <CoverLeftPage settings={settings} compact={compact} />
                )}
                {currentMobileItem.type === "dish" && (
                  <MenuDishPage
                    page={currentMobileItem.page}
                    side="left"
                    restaurantName={restaurantName}
                    compact={compact}
                    onSelectDish={handleSelectDish}
                  />
                )}
                {currentMobileItem.type === "back" && (
                  <BackCoverPage
                    settings={settings}
                    onReturnCover={() => goMobile(0)}
                    onOpenFullMenu={onOpenFullMenu}
                    compact={compact}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Mobile Bottom Flip Controls */}
        <div className="mt-4 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => goMobile(mobileIndex - 1)}
            disabled={mobileIndex === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#0B0908] border border-[#C5A477]/35 text-xs uppercase tracking-wider text-[#F4EBDD] disabled:opacity-35 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 text-[#C5A477]" />
            <span>Prev</span>
          </button>

          <span className="text-[11px] uppercase tracking-[0.2em] text-[#C5A477]">
            {mobileIndex === 0
              ? "Cover"
              : mobileIndex === 1
                ? "Story"
                : currentMobileItem.type === "back"
                  ? "Back Cover"
                  : `Page ${mobileIndex - 1} / ${pages.length}`}
          </span>

          <button
            type="button"
            onClick={() => goMobile(mobileIndex + 1)}
            disabled={mobileIndex >= mobileSequence.length - 1}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#F4EBDD] text-xs uppercase tracking-wider font-semibold text-[#0B0908] disabled:opacity-35 cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Dish Photo, Details & Price Modal */}
      <DishDetailModal
        selected={selectedDish}
        onClose={() => setSelectedDish(null)}
      />
    </div>
  );
}
