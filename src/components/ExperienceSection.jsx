import { motion } from "framer-motion";
import SplitButton from "./SplitButton";
import ParticleMorphShowcase from "./ParticleMorphShowcase";
import { useRestaurantData } from "../context/RestaurantDataContext";

const MERGED_SPACES = [
  {
    src: "/images/ambience/pool-gazebo-day.jpg",
    alt: "Daytime poolside sunken gazebo dining pavilion",
    eyebrow: "Exterior Courtyard",
    title: "Poolside Gazebos & Open Waters",
    badge: "350+ Dining Seats",
    span: "sm:col-span-2 lg:col-span-6 aspect-[16/10] lg:aspect-auto lg:h-[320px]",
    featured: true,
  },
  {
    src: "/images/ambience/chandelier-banquet.jpg",
    alt: "Grand chandelier indoor dining and banquet hall",
    eyebrow: "Indoor Sanctuary",
    title: "Grand Chandelier Hall & Private Suites",
    span: "lg:col-span-3 aspect-[4/3] lg:aspect-auto lg:h-[320px]",
  },
  {
    src: "/images/ambience/venice-street-day.jpg",
    alt: "Venice street-themed outdoor patio and European architecture",
    eyebrow: "Via Venezia",
    title: "European Arched Promenade & Live Bakery",
    span: "lg:col-span-3 aspect-[4/3] lg:aspect-auto lg:h-[320px]",
  },
  {
    src: "/images/ambience/floating-pods-night.jpg",
    alt: "Illuminated floating dining pods at night",
    eyebrow: "Twilight Water",
    title: "Floating Dining Pods",
    span: "lg:col-span-4 aspect-[4/3] lg:aspect-auto lg:h-[260px]",
  },
  {
    src: "/images/ambience/golden-water-pods.jpg",
    alt: "Golden lit waterfront dining pods",
    eyebrow: "Canal Lounge",
    title: "Golden Waterfront Pods",
    span: "lg:col-span-4 aspect-[4/3] lg:aspect-auto lg:h-[260px]",
  },
  {
    src: "/images/ambience/live-fire-bar-flair.jpg",
    alt: "Live culinary and mocktail bar flair",
    eyebrow: "Artisan Bar",
    title: "Live Mocktail & Culinary Flair",
    span: "lg:col-span-4 aspect-[4/3] lg:aspect-auto lg:h-[260px]",
  },
  {
    src: "/images/ambience/pool-arches-day.jpg",
    alt: "Poolside European arches",
    eyebrow: "Colonnade",
    title: "Poolside European Arches",
    span: "lg:col-span-3 aspect-[4/3] lg:aspect-auto lg:h-[230px]",
  },
  {
    src: "/images/ambience/twilight-sunken-pool.jpg",
    alt: "Twilight sunken pool lounge seating",
    eyebrow: "Nightfall Escape",
    title: "Twilight Sunken Lounge",
    span: "lg:col-span-3 aspect-[4/3] lg:aspect-auto lg:h-[230px]",
  },
  {
    src: "/images/ambience/cozy-table-gathering.jpg",
    alt: "Warm evening table gathering",
    eyebrow: "Family Dining",
    title: "Evening Table Gatherings",
    span: "lg:col-span-3 aspect-[4/3] lg:aspect-auto lg:h-[230px]",
  },
  {
    src: "/images/ambience/waterfront-terrace-night.jpg",
    alt: "Waterfront terrace night view",
    eyebrow: "Terrace View",
    title: "Waterfront Night Terrace",
    span: "lg:col-span-3 aspect-[4/3] lg:aspect-auto lg:h-[230px]",
  },
];

export default function ExperienceSection() {
  const { settings } = useRestaurantData();

  return (
    <section
      id="experience"
      className="relative bg-[#090807] text-[#F4EBDD] py-24 sm:py-32 overflow-hidden cinema-grain border-t border-[#C5A477]/15"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-16">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7 }}
          className="grid lg:grid-cols-12 gap-8 items-end"
        >
          <div className="lg:col-span-7">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#C5A477] mb-3">
              05 / Restaurant Atmosphere
            </p>
            <h2 className="font-serif-display text-3xl sm:text-5xl text-[#F4EBDD] leading-tight">
              Architecture, Light &{" "}
              <span className="italic font-serif-editorial font-normal text-[#C5A477]">
                Venetian Spaces
              </span>
            </h2>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-4">
            <p className="text-sm text-[#F4EBDD]/75 leading-relaxed lg:text-right max-w-md">
              From sunlit pool gazebos and pastel European facades to crystal-chandelier halls for
              350 dining guests and 700-guest banquets.
            </p>
            <SplitButton
              label="Reserve Your Zone"
              href="#reserve"
              variant="outline"
              icon="plus"
            />
          </div>
        </motion.div>

        <ParticleMorphShowcase spaces={MERGED_SPACES} />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.75 }}
          className="grid md:grid-cols-12 gap-6 items-center rounded-2xl border border-[#C5A477]/20 bg-[#17110E]/85 overflow-hidden"
        >
          <div className="md:col-span-7 aspect-[16/9] md:aspect-auto md:h-[340px] overflow-hidden group">
            <img
              src="/images/ambience/aerial-pool-night.jpg"
              alt="Aerial night view of De Little Venice illuminated pool complex"
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </div>
          <div className="md:col-span-5 p-6 sm:p-10 space-y-4">
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#C5A477]">
              Nightfall View • {settings.rating || 4.3}★ Rated
            </p>
            <h3 className="font-serif-display text-2xl sm:text-3xl text-[#F4EBDD] leading-snug">
              An Illuminated Canal Escape in Surat
            </h3>
            <p className="text-xs sm:text-sm text-[#F4EBDD]/75 leading-relaxed">
              Rated {settings.rating || 4.3}★ across{" "}
              {Number(settings.total_reviews || 2145).toLocaleString()} Google reviews — designed for
              unhurried family dinners, couple evenings, and grand 700-guest celebrations.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
