import { useState, useMemo, useCallback, useEffect } from "react";
import {
  Expand,
  X,
  Play,
  Pause,
  LayoutGrid,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { useRestaurantData } from "../../context/RestaurantDataContext";
import { GALLERY_CATEGORIES } from "../../services/galleryService";

function buildLoopTrack(items) {
  if (!items || items.length === 0) return [];
  let base = [...items];
  while (base.length < 4) {
    base = [...base, ...items];
  }
  return [...base, ...base];
}

function GalleryPhotoCard({ img, onSelect, className = "" }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(img)}
      className={`group relative rounded-2xl overflow-hidden bg-[#17110E] border border-[#C5A477]/20 hover:border-[#C5A477]/70 text-left cursor-pointer transition-all shadow-xl ${className}`}
    >
      <div className="aspect-[4/3] overflow-hidden">
        <img
          src={img.image_url}
          alt={img.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      </div>
      <div
        className="absolute inset-0 flex flex-col justify-between p-5"
        style={{
          background:
            "linear-gradient(180deg, rgba(9,8,7,0.12) 0%, transparent 45%, rgba(9,8,7,0.92) 100%)",
        }}
      >
        <div className="flex items-center justify-between">
          <span className="px-2.5 py-1 rounded-full bg-[#090807]/75 border border-[#C5A477]/35 text-[10px] uppercase tracking-wider text-[#D8C5A8]">
            {img.category}
          </span>
          <span className="w-8 h-8 rounded-full bg-[#090807]/75 border border-[#C5A477]/45 text-[#F4EBDD] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <Expand className="w-3.5 h-3.5" />
          </span>
        </div>
        <div>
          <h2 className="font-serif-display text-xl text-[#F4EBDD]">
            {img.title}
          </h2>
          {img.description && (
            <p className="text-xs text-[#D8C5A8]/80 mt-1 line-clamp-2">
              {img.description}
            </p>
          )}
        </div>
      </div>
    </button>
  );
}

export default function GalleryPage() {
  const { galleryImages, loading } = useRestaurantData();
  const [activeCategory, setActiveCategory] = useState("All");
  const [viewMode, setViewMode] = useState("stream");
  const [autoScroll, setAutoScroll] = useState(true);
  const [expanded, setExpanded] = useState(null);

  const filtered = useMemo(() => {
    if (activeCategory === "All") return galleryImages;
    return galleryImages.filter((g) => g.category === activeCategory);
  }, [galleryImages, activeCategory]);

  const { topTrack, bottomTrack } = useMemo(() => {
    if (filtered.length <= 3) {
      return { topTrack: buildLoopTrack(filtered), bottomTrack: [] };
    }
    const mid = Math.ceil(filtered.length / 2);
    return {
      topTrack: buildLoopTrack(filtered.slice(0, mid)),
      bottomTrack: buildLoopTrack(filtered.slice(mid)),
    };
  }, [filtered]);

  const stepExpanded = useCallback(
    (dir) => {
      if (!expanded || filtered.length <= 1) return;
      const idx = filtered.findIndex((g) => g.id === expanded.id);
      if (idx === -1) return;
      const nextIdx = (idx + dir + filtered.length) % filtered.length;
      setExpanded(filtered[nextIdx]);
    },
    [expanded, filtered]
  );

  useEffect(() => {
    if (!expanded) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setExpanded(null);
      else if (e.key === "ArrowRight") stepExpanded(1);
      else if (e.key === "ArrowLeft") stepExpanded(-1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [expanded, stepExpanded]);

  return (
    <div className="min-h-screen bg-[#090807] text-[#F4EBDD] flex flex-col cinema-grain">
      <Navbar />

      <main className="flex-1 pt-32 pb-24 space-y-10 overflow-hidden">
        <div className="px-5 sm:px-8 max-w-7xl w-full mx-auto space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-4">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#C5A477]">
              Visual Sanctuary
            </p>
            <h1 className="font-serif-display text-4xl sm:text-6xl text-[#F4EBDD]">
              Gallery of{" "}
              <span className="italic font-serif-editorial font-normal text-[#C5A477]">
                De Little Venice
              </span>
            </h1>
            <p className="text-sm text-[#D8C5A8]/80">
              Explore authentic photographs of our poolside sunken pods, Italian
              & Indian plates, indoor chandelier hall, and twilight courtyard.
            </p>
          </div>

          {/* Category Filter Pills & Auto-Scroll Controls */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center justify-center gap-2">
              {["All", ...GALLERY_CATEGORIES].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-xs uppercase tracking-[0.16em] cursor-pointer transition-colors ${
                    activeCategory === cat
                      ? "bg-[#C5A477] text-[#090807] font-medium"
                      : "bg-[#17110E] text-[#D8C5A8]/80 border border-[#C5A477]/25 hover:border-[#C5A477]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2.5">
              {viewMode === "stream" && (
                <button
                  type="button"
                  onClick={() => setAutoScroll((v) => !v)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#17110E] border border-[#C5A477]/35 hover:border-[#C5A477] text-xs uppercase tracking-[0.16em] text-[#F4EBDD] cursor-pointer transition-colors"
                >
                  {autoScroll ? (
                    <>
                      <Pause className="w-3.5 h-3.5 text-[#C5A477]" />
                      <span>Pause Scroll</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 text-[#C5A477]" />
                      <span>Resume Scroll</span>
                    </>
                  )}
                </button>
              )}

              <div className="inline-flex items-center p-0.5 rounded-xl bg-[#17110E] border border-[#C5A477]/25">
                <button
                  type="button"
                  onClick={() => setViewMode("stream")}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[11px] uppercase tracking-wider cursor-pointer transition-colors ${
                    viewMode === "stream"
                      ? "bg-[#C5A477] text-[#090807] font-semibold"
                      : "text-[#D8C5A8]/75 hover:text-[#F4EBDD]"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Auto Scroll</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[11px] uppercase tracking-wider cursor-pointer transition-colors ${
                    viewMode === "grid"
                      ? "bg-[#C5A477] text-[#090807] font-semibold"
                      : "text-[#D8C5A8]/75 hover:text-[#F4EBDD]"
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Grid</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Gallery Photos */}
        {loading ? (
          <div className="px-5 sm:px-8 max-w-7xl mx-auto grid sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3, 4, 5, 6].map((k) => (
              <div
                key={k}
                className="aspect-[4/3] rounded-2xl bg-[#17110E]/70 border border-[#C5A477]/15"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center px-5">
            <p className="font-serif-editorial italic text-2xl text-[#D8C5A8]">
              No photographs published in this category yet.
            </p>
          </div>
        ) : viewMode === "stream" ? (
          <div
            data-paused={!autoScroll || Boolean(expanded)}
            className="marquee-group relative space-y-6"
          >
            {/* Soft Left & Right Edge Fades */}
            <div className="hidden sm:block absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#090807] to-transparent z-20 pointer-events-none" />
            <div className="hidden sm:block absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#090807] to-transparent z-20 pointer-events-none" />

            {/* Top Auto-Scrolling Row */}
            <div className="flex gap-6 w-max animate-marquee-left px-4">
              {topTrack.map((img, idx) => (
                <GalleryPhotoCard
                  key={`top-${img.id}-${idx}`}
                  img={img}
                  onSelect={setExpanded}
                  className="w-[300px] sm:w-[370px] lg:w-[400px] shrink-0"
                />
              ))}
            </div>

            {/* Bottom Auto-Scrolling Row (opposite direction) */}
            {bottomTrack.length > 0 && (
              <div className="flex gap-6 w-max animate-marquee-right px-4">
                {bottomTrack.map((img, idx) => (
                  <GalleryPhotoCard
                    key={`bot-${img.id}-${idx}`}
                    img={img}
                    onSelect={setExpanded}
                    className="w-[300px] sm:w-[370px] lg:w-[400px] shrink-0"
                  />
                ))}
              </div>
            )}

            <p className="text-center text-[10px] uppercase tracking-[0.24em] text-[#D8C5A8]/60 pt-2">
              Hover any photo to pause • Click to inspect full view
            </p>
          </div>
        ) : (
          <div className="px-5 sm:px-8 max-w-7xl mx-auto grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((img) => (
              <GalleryPhotoCard
                key={img.id}
                img={img}
                onSelect={setExpanded}
              />
            ))}
          </div>
        )}
      </main>

      {expanded && (
        <div
          onClick={() => setExpanded(null)}
          className="fixed inset-0 z-50 bg-[#090807]/92 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full bg-[#17110E] border border-[#C5A477]/45 overflow-hidden shadow-2xl rounded-2xl"
          >
            <button
              type="button"
              onClick={() => setExpanded(null)}
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-[#090807]/80 hover:bg-[#C5A477] text-[#F4EBDD] hover:text-[#090807] border border-[#C5A477]/45 flex items-center justify-center cursor-pointer transition-colors"
              aria-label="Close image"
            >
              <X className="w-4 h-4" />
            </button>

            {filtered.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => stepExpanded(-1)}
                  aria-label="Previous image"
                  className="absolute left-3 top-[38%] -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-[#090807]/80 hover:bg-[#C5A477] text-[#F4EBDD] hover:text-[#090807] border border-[#C5A477]/45 flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepExpanded(1)}
                  aria-label="Next image"
                  className="absolute right-3 top-[38%] -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-[#090807]/80 hover:bg-[#C5A477] text-[#F4EBDD] hover:text-[#090807] border border-[#C5A477]/45 flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}

            <div className="max-h-[72vh] bg-[#090807] flex items-center justify-center">
              <img
                src={expanded.image_url}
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
              {expanded.description && (
                <p className="text-sm text-[#F4EBDD]/75 mt-1.5">
                  {expanded.description}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
