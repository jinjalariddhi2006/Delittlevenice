import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import SplitButton from "./SplitButton";
import ReviewSpotlightCarousel from "./ReviewSpotlightCarousel";
import { GUEST_REVIEWS } from "../data/reviewsData";
import { useRestaurantData } from "../context/RestaurantDataContext";

export default function ReviewsSection() {
  const { settings } = useRestaurantData();

  return (
    <section
      id="reviews"
      className="relative bg-[#17110E] text-[#F4EBDD] py-24 sm:py-32 overflow-hidden cinema-grain border-t border-[#C5A477]/15"
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 15%, rgba(197,164,119,0.1) 0%, transparent 60%)",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 mb-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75 }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-8"
        >
          <div className="max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#C5A477] mb-3">
              06 / Google Reviews • {settings.rating || 4.3}★ Rated
            </p>
            <h2 className="font-serif-display text-3xl sm:text-5xl text-[#F4EBDD] leading-tight">
              Words From{" "}
              <span className="italic font-serif-editorial font-normal text-[#C5A477]">
                Our Guests
              </span>
            </h2>
            <p className="text-sm sm:text-base text-[#D8C5A8]/80 mt-4 leading-relaxed">
              {settings.rating || 4.3} on Google •{" "}
              {Number(settings.total_reviews || 2145).toLocaleString()}+ real
              guest dispatches from our Laskana–Kamrej water sanctuary.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5">
            <Link to="/reviews">
              <SplitButton
                label="Explore Reviews Page"
                variant="cream"
                icon="arrow"
              />
            </Link>
            {settings.google_maps_url && (
              <a
                href={settings.google_maps_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 border border-[#C5A477]/40 bg-[#0B0908]/75 hover:border-[#C5A477] text-xs uppercase tracking-[0.18em] text-[#F4EBDD] transition-colors"
              >
                <span>Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#C5A477]" />
              </a>
            )}
          </div>
        </motion.div>
      </div>

      {/* Center-Spotlight Horizontal Scrolling Review Strip */}
      <div className="relative z-10">
        <ReviewSpotlightCarousel
          reviews={GUEST_REVIEWS}
          fadeColor="#17110E"
        />
      </div>
    </section>
  );
}
