import { useState, useMemo, useRef } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Star,
  Quote,
  ExternalLink,
  Send,
  CheckCircle2,
} from "lucide-react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import SplitButton from "../../components/SplitButton";
import { GUEST_REVIEWS, RATING_BREAKDOWN } from "../../data/reviewsData";
import { DINING_ZONES } from "../../data/restaurantData";
import { useRestaurantData } from "../../context/RestaurantDataContext";
import { useToast } from "../../context/ToastContext";

const REVIEW_CATEGORIES = [
  "All",
  "Ambience & Pods",
  "Food & Sizzlers",
  "Family & Events",
];

function StarDisplay({ rating, size = "w-4 h-4" }) {
  return (
    <div className="flex items-center gap-1" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${size} ${
            star <= rating
              ? "fill-[#C5A477] text-[#C5A477]"
              : "text-[#C5A477]/25"
          }`}
        />
      ))}
    </div>
  );
}

function EditorialReviewCard({ review, index }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.6, delay: (index % 3) * 0.08 }}
      className="rounded-2xl bg-[#17110E]/90 border border-[#C5A477]/22 hover:border-[#C5A477]/65 transition-all duration-300 p-6 sm:p-7 space-y-4 shadow-[0_22px_55px_rgba(0,0,0,0.45)]"
    >
      <div className="flex items-center justify-between gap-3">
        <StarDisplay rating={review.rating} />
        <span className="px-2.5 py-1 rounded-full bg-[#090807] border border-[#C5A477]/25 text-[10px] uppercase tracking-[0.18em] text-[#C5A477]">
          {review.verifiedGoogle ? "Google Verified" : review.category}
        </span>
      </div>

      <div className="space-y-2.5">
        <Quote className="w-5 h-5 text-[#C5A477]/30" />
        <p className="text-sm text-[#F4EBDD]/88 leading-relaxed">
          “{review.reviewText}”
        </p>
      </div>

      {review.ownerReply && (
        <div className="p-3 rounded-xl bg-[#090807]/75 border border-[#C5A477]/18 text-xs text-[#D8C5A8]/80 italic">
          <span className="not-italic text-[10px] uppercase tracking-[0.18em] text-[#C5A477] block mb-1">
            Management Response
          </span>
          “{review.ownerReply}”
        </div>
      )}

      <div className="pt-4 border-t border-[#C5A477]/15 flex items-end justify-between gap-3">
        <div>
          <h3 className="font-serif-display text-lg text-[#F4EBDD]">
            {review.reviewerName}
          </h3>
          <p className="text-[11px] text-[#D8C5A8]/70 mt-0.5">
            {review.zone} • {review.highlightDish}
          </p>
        </div>
        <span className="text-[10px] uppercase tracking-[0.18em] text-[#C5A477]/75 shrink-0">
          {review.publishedAt}
        </span>
      </div>
    </motion.article>
  );
}

export default function ReviewsPage() {
  const { settings } = useRestaurantData();
  const toast = useToast();

  const [reviews, setReviews] = useState(GUEST_REVIEWS);
  const [activeFilter, setActiveFilter] = useState("All");
  const [submitted, setSubmitted] = useState(false);

  const [form, setForm] = useState({
    reviewerName: "",
    rating: 5,
    zone: DINING_ZONES[0]?.name || "Poolside Sunken Pods",
    highlightDish: "",
    category: "Ambience & Pods",
    reviewText: "",
  });

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    restDelta: 0.001,
  });

  const heroRef = useRef(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroParallaxY = useTransform(heroProgress, [0, 1], [0, 48]);

  const wallRef = useRef(null);
  const { scrollYProgress: wallProgress } = useScroll({
    target: wallRef,
    offset: ["start end", "end start"],
  });
  const centerColumnY = useTransform(wallProgress, [0, 1], [28, -28]);
  const sideColumnY = useTransform(wallProgress, [0, 1], [-16, 16]);

  const filteredReviews = useMemo(() => {
    if (activeFilter === "All") return reviews;
    return reviews.filter((r) => r.category === activeFilter);
  }, [reviews, activeFilter]);

  const columns = useMemo(() => {
    const col1 = [];
    const col2 = [];
    const col3 = [];
    filteredReviews.forEach((rev, i) => {
      if (i % 3 === 0) col1.push(rev);
      else if (i % 3 === 1) col2.push(rev);
      else col3.push(rev);
    });
    return [col1, col2, col3];
  }, [filteredReviews]);

  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!form.reviewerName.trim() || !form.reviewText.trim()) {
      toast.error("Please enter your name and dining review.");
      return;
    }

    const newReview = {
      id: `guest-${Date.now()}`,
      reviewerName: form.reviewerName.trim(),
      rating: form.rating,
      publishedAt: "Just Now",
      category: form.category,
      zone: form.zone,
      highlightDish: form.highlightDish.trim() || "Evening Dining",
      reviewText: form.reviewText.trim(),
      verifiedGoogle: false,
    };

    setReviews((prev) => [newReview, ...prev]);
    setSubmitted(true);
    setActiveFilter("All");
    setForm({
      reviewerName: "",
      rating: 5,
      zone: DINING_ZONES[0]?.name || "Poolside Sunken Pods",
      highlightDish: "",
      category: "Ambience & Pods",
      reviewText: "",
    });
    toast.success("Thank you! Your dining review has been added to our guest wall.");
  };

  return (
    <div className="min-h-screen bg-[#090807] text-[#F4EBDD] flex flex-col cinema-grain">
      {/* Scroll Progress Line */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#C5A477] via-[#F4EBDD] to-[#C5A477] origin-left z-50 pointer-events-none"
      />

      <Navbar />

      <main className="flex-1 pt-28 sm:pt-32 pb-24 space-y-24 overflow-hidden">
        {/* Hero Rating & Scroll Breakdown */}
        <section ref={heroRef} className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div
            style={{ y: heroParallaxY }}
            className="grid lg:grid-cols-12 gap-10 items-center"
          >
            <div className="lg:col-span-7 space-y-5">
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-[11px] uppercase tracking-[0.28em] text-[#C5A477]"
              >
                Guest Voices • Laskana, Surat
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.08 }}
                className="font-serif-display text-4xl sm:text-6xl text-[#F4EBDD] leading-[1.08]"
              >
                Evening Memories{" "}
                <span className="italic font-serif-editorial font-normal text-[#C5A477]">
                  By Still Waters
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.16 }}
                className="text-sm sm:text-base text-[#D8C5A8]/80 max-w-xl leading-relaxed"
              >
                From candlelit sunken water pods and glass aquatics to 700-guest
                chandelier banquets, explore what Surat families, couples, and
                corporate hosts share about dining at {settings.restaurant_name || "De Little Venice"}.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.24 }}
                className="flex flex-wrap items-center gap-4 pt-2"
              >
                <a href="#share-review">
                  <SplitButton
                    label="Share Your Review"
                    variant="cream"
                    icon="plus"
                  />
                </a>
                {settings.google_maps_url && (
                  <a
                    href={settings.google_maps_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 border border-[#C5A477]/40 bg-[#17110E]/80 hover:border-[#C5A477] text-xs uppercase tracking-[0.18em] text-[#F4EBDD] transition-colors"
                  >
                    <span>Review on Google</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#C5A477]" />
                  </a>
                )}
              </motion.div>
            </div>

            {/* Rating Summary Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.15 }}
              className="lg:col-span-5 rounded-2xl bg-[#17110E]/92 border border-[#C5A477]/30 p-7 sm:p-8 shadow-[0_28px_70px_rgba(0,0,0,0.6)] space-y-6"
            >
              <div className="flex items-center justify-between gap-4 border-b border-[#C5A477]/20 pb-5">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.24em] text-[#C5A477]">
                    Overall Google Rating
                  </p>
                  <div className="flex items-baseline gap-3 mt-1">
                    <span className="font-serif-display text-5xl sm:text-6xl text-[#F4EBDD]">
                      {settings.rating || 4.3}
                    </span>
                    <span className="text-sm text-[#D8C5A8]/70">/ 5.0</span>
                  </div>
                </div>
                <div className="text-right space-y-1.5">
                  <StarDisplay rating={4} size="w-4 h-4" />
                  <p className="text-xs text-[#D8C5A8]/80">
                    {Number(settings.total_reviews || 2145).toLocaleString()}+ Reviews
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {RATING_BREAKDOWN.map((row, idx) => (
                  <div key={row.stars} className="flex items-center gap-3 text-xs">
                    <span className="w-8 text-[#C5A477] font-medium">
                      {row.label}
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-[#090807] overflow-hidden border border-[#C5A477]/15">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${row.percent}%` }}
                        viewport={{ once: true }}
                        transition={{
                          duration: 0.9,
                          delay: idx * 0.08,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="h-full rounded-full bg-gradient-to-r from-[#8C7052] to-[#C5A477]"
                      />
                    </div>
                    <span className="w-10 text-right text-[#D8C5A8]/70 tabular-nums">
                      {row.percent}%
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* Scroll-Parallax 3-Column Guest Review Wall */}
        <section ref={wallRef} className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#C5A477]/20 pb-6">
            <div>
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#C5A477]">
                Curated Guest Wall
              </p>
              <h2 className="font-serif-display text-3xl sm:text-4xl text-[#F4EBDD] mt-1">
                Browse By Dining Experience
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {REVIEW_CATEGORIES.map((cat) => {
                const active = activeFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveFilter(cat)}
                    className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.16em] transition-all cursor-pointer border ${
                      active
                        ? "bg-[#C5A477] text-[#090807] border-[#C5A477] font-semibold"
                        : "bg-[#17110E] text-[#D8C5A8]/80 border-[#C5A477]/25 hover:border-[#C5A477]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
            <motion.div style={{ y: sideColumnY }} className="space-y-6">
              {columns[0].map((rev, idx) => (
                <EditorialReviewCard key={rev.id} review={rev} index={idx} />
              ))}
            </motion.div>

            <motion.div style={{ y: centerColumnY }} className="space-y-6">
              {columns[1].map((rev, idx) => (
                <EditorialReviewCard key={rev.id} review={rev} index={idx + 1} />
              ))}
            </motion.div>

            <motion.div
              style={{ y: sideColumnY }}
              className="space-y-6 md:col-span-2 lg:col-span-1"
            >
              {columns[2].map((rev, idx) => (
                <EditorialReviewCard key={rev.id} review={rev} index={idx + 2} />
              ))}
            </motion.div>
          </div>
        </section>

        {/* Interactive Share Your Review Section */}
        <section
          id="share-review"
          className="max-w-4xl mx-auto px-5 sm:px-8"
        >
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7 }}
            className="rounded-2xl bg-[#17110E]/95 border border-[#C5A477]/30 p-6 sm:p-10 space-y-6 shadow-[0_28px_70px_rgba(0,0,0,0.55)]"
          >
            <div className="text-center space-y-2">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#C5A477]">
                Dined With Us Recently?
              </p>
              <h2 className="font-serif-display text-2xl sm:text-4xl text-[#F4EBDD]">
                Leave Your{" "}
                <span className="italic font-serif-editorial font-normal text-[#C5A477]">
                  Guest Impression
                </span>
              </h2>
            </div>

            {submitted && (
              <div className="flex items-center gap-3 p-4 rounded-xl bg-[#C5A477]/15 border border-[#C5A477]/40 text-xs sm:text-sm text-[#F4EBDD]">
                <CheckCircle2 className="w-5 h-5 text-[#C5A477] shrink-0" />
                <span>
                  Your review is now featured at the top of our Guest Wall above.
                </span>
              </div>
            )}

            <form onSubmit={handleSubmitReview} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-[#C5A477] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    value={form.reviewerName}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, reviewerName: e.target.value }))
                    }
                    placeholder="e.g. Aarav Patel"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090807] border border-[#C5A477]/25 text-sm text-[#F4EBDD] placeholder:text-[#D8C5A8]/40 focus:outline-none focus:border-[#C5A477]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-[#C5A477] mb-1.5">
                    Your Rating
                  </label>
                  <div className="flex items-center gap-2 h-[42px] px-4 rounded-xl bg-[#090807] border border-[#C5A477]/25">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({ ...prev, rating: star }))
                        }
                        aria-label={`Rate ${star} stars`}
                        className="cursor-pointer transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= form.rating
                              ? "fill-[#C5A477] text-[#C5A477]"
                              : "text-[#C5A477]/30"
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-auto text-xs text-[#D8C5A8]/75">
                      {form.rating}.0 / 5
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-[#C5A477] mb-1.5">
                    Dining Zone
                  </label>
                  <select
                    value={form.zone}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, zone: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090807] border border-[#C5A477]/25 text-sm text-[#F4EBDD] focus:outline-none focus:border-[#C5A477]"
                  >
                    {DINING_ZONES.map((z) => (
                      <option key={z.id} value={z.name}>
                        {z.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-[#C5A477] mb-1.5">
                    Experience Tag
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, category: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090807] border border-[#C5A477]/25 text-sm text-[#F4EBDD] focus:outline-none focus:border-[#C5A477]"
                  >
                    {REVIEW_CATEGORIES.filter((c) => c !== "All").map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-[#C5A477] mb-1.5">
                    Favorite Dish
                  </label>
                  <input
                    type="text"
                    value={form.highlightDish}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, highlightDish: e.target.value }))
                    }
                    placeholder="e.g. Triple Sauce Pasta"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090807] border border-[#C5A477]/25 text-sm text-[#F4EBDD] placeholder:text-[#D8C5A8]/40 focus:outline-none focus:border-[#C5A477]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-[#C5A477] mb-1.5">
                  Your Review *
                </label>
                <textarea
                  rows={3}
                  value={form.reviewText}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, reviewText: e.target.value }))
                  }
                  placeholder="Share what you loved about the sunken water pods, dishes, or service..."
                  className="w-full px-4 py-3 rounded-xl bg-[#090807] border border-[#C5A477]/25 text-sm text-[#F4EBDD] placeholder:text-[#D8C5A8]/40 focus:outline-none focus:border-[#C5A477]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#F4EBDD] hover:bg-[#E7D8C2] text-[#0B0908] text-xs font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Post Review</span>
                </button>

                {settings.google_maps_url && (
                  <a
                    href={settings.google_maps_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-xs text-[#C5A477] hover:text-[#F4EBDD] transition-colors"
                  >
                    <span>Also post on Google Maps</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </form>
          </motion.div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
