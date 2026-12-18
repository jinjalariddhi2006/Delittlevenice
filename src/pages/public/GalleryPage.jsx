import { useState, useMemo } from "react";
import { Expand, X } from "lucide-react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { useRestaurantData } from "../../context/RestaurantDataContext";
import { GALLERY_CATEGORIES } from "../../services/galleryService";

export default function GalleryPage() {
  const { galleryImages, loading } = useRestaurantData();
  const [activeCategory, setActiveCategory] = useState("All");
  const [expanded, setExpanded] = useState(null);

  const filtered = useMemo(() => {
    if (activeCategory === "All") return galleryImages;
    return galleryImages.filter((g) => g.category === activeCategory);
  }, [galleryImages, activeCategory]);

  return (
    <div className="min-h-screen bg-[#090807] text-[#F4EBDD] flex flex-col cinema-grain">
      <Navbar />

      <main className="flex-1 pt-32 pb-24 px-5 sm:px-8 max-w-7xl w-full mx-auto space-y-12">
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
            Explore authentic photographs of our poolside sunken pods, Italian & Indian plates, indoor chandelier hall, and twilight courtyard.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {["All", ...GALLERY_CATEGORIES].map((cat) => (
            <button
              key={cat}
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

        {/* Photo Grid */}
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3, 4, 5, 6].map((k) => (
              <div
                key={k}
                className="aspect-[4/3] rounded-2xl bg-[#17110E]/70 border border-[#C5A477]/15"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-serif-editorial italic text-2xl text-[#D8C5A8]">
              No photographs published in this category yet.
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((img) => (
              <button
                key={img.id}
                onClick={() => setExpanded(img)}
                className="group relative rounded-2xl overflow-hidden bg-[#17110E] border border-[#C5A477]/20 hover:border-[#C5A477]/70 text-left cursor-pointer transition-all shadow-xl"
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
              onClick={() => setExpanded(null)}
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-[#090807]/80 border border-[#C5A477]/45 text-[#F4EBDD] flex items-center justify-center cursor-pointer"
              aria-label="Close image"
            >
              <X className="w-4 h-4" />
            </button>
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
