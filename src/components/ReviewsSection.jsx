import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Star, Quote, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import SplitButton from "./SplitButton";
import { GUEST_REVIEWS } from "../data/reviewsData";
import { useRestaurantData } from "../context/RestaurantDataContext";

function StarRow({ rating }) {
  return (
    <div className="flex items-center gap-1" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-3.5 h-3.5 ${
            star <= rating
              ? "fill-[#C5A477] text-[#C5A477]"
              : "text-[#C5A477]/25"
          }`}
        />
      ))}
    </div>
  );
}

function ReviewMarqueeCard({ review }) {
  return (
    <article className="w-[330px] sm:w-[390px] shrink-0 rounded-2xl bg-[#0B0908]/90 border border-[#C5A477]/22 hover:border-[#C5A477]/65 transition-colors duration-300 p-6 flex flex-col justify-between gap-5 shadow-[0_18px_45px_rgba(0,0,0,0.45)]">
      <div className="space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <StarRow rating={review.rating} />
          <span className="text-[10px] uppercase tracking-[0.2em] text-[#C5A477]/85">
            {review.verifiedGoogle ? "Google Verified" : review.zone}
          </span>
        </div>

        <div className="relative">
          <Quote className="w-5 h-5 text-[#C5A477]/25 mb-1.5" />
          <p className="text-sm text-[#F4EBDD]/85 leading-relaxed line-clamp-4">
            “{review.reviewText}”
          </p>
        </div>

        {review.ownerReply && (
          <div className="pl-3 border-l-2 border-[#C5A477]/45 text-[11px] text-[#D8C5A8]/75 italic">
            Host reply: “{review.ownerReply}”
          </div>
        )}
      </div>

      <div className="pt-3.5 border-t border-[#C5A477]/15 flex items-center justify-between gap-3">
        <div>
          <p className="font-serif-display text-base text-[#F4EBDD]">
            {review.reviewerName}
          </p>
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#D8C5A8]/65">
            {review.highlightDish}
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-[#17110E] border border-[#C5A477]/25 text-[9.5px] uppercase tracking-wider text-[#C5A477]">
          {review.publishedAt}
        </span>
      </div>
    </article>
  );
}

export default function ReviewsSection() {
  const { settings } = useRestaurantData();
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const rowOneX = useTransform(scrollYProgress, [0, 1], [30, -30]);
  const rowTwoX = useTransform(scrollYProgress, [0, 1], [-30, 30]);

  const rowA = [...GUEST_REVIEWS.slice(0, 4), ...GUEST_REVIEWS.slice(0, 4)];
  const rowB = [...GUEST_REVIEWS.slice(4), ...GUEST_REVIEWS.slice(4)];

  return (
    <section
      id="reviews"
      ref={sectionRef}
      className="relative bg-[#17110E] text-[#F4EBDD] py-24 sm:py-32 overflow-hidden cinema-grain border-t border-[#C5A477]/15"
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 15%, rgba(197,164,119,0.1) 0%, transparent 60%)",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 mb-14">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75 }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-8"
        >
          <div className="max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#C5A477] mb-3">
              06 / Guest Voices • {settings.rating || 4.3}★ Rated
            </p>
            <h2 className="font-serif-display text-3xl sm:text-5xl text-[#F4EBDD] leading-tight">
              Words From{" "}
              <span className="italic font-serif-editorial font-normal text-[#C5A477]">
                Our Guests
              </span>
            </h2>
            <p className="text-sm sm:text-base text-[#D8C5A8]/80 mt-4 leading-relaxed">
              Rated {settings.rating || 4.3}★ across{" "}
              {Number(settings.total_reviews || 2145).toLocaleString()}+ Google
              visits — stories from evening dinners in our sunken water pods,
              Italian hearth nights, and chandelier banquet celebrations.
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

      {/* Dual-Track Scrolling Marquee + Scroll Parallax */}
      <div className="relative z-10 space-y-6 marquee-group">
        {/* Fade masks on left & right edges */}
        <div className="hidden sm:block absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#17110E] to-transparent z-20 pointer-events-none" />
        <div className="hidden sm:block absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#17110E] to-transparent z-20 pointer-events-none" />

        <motion.div style={{ x: rowOneX }}>
          <div className="flex gap-5 w-max animate-marquee-left">
            {rowA.map((rev, idx) => (
              <ReviewMarqueeCard key={`${rev.id}-a-${idx}`} review={rev} />
            ))}
          </div>
        </motion.div>

        <motion.div style={{ x: rowTwoX }}>
          <div className="flex gap-5 w-max animate-marquee-right">
            {rowB.map((rev, idx) => (
              <ReviewMarqueeCard key={`${rev.id}-b-${idx}`} review={rev} />
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
