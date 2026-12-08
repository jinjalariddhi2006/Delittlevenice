import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { RESTAURANT_INFO } from "../data/restaurantData";
import SplitButton from "./SplitButton";

function InstagramIcon({ className = "w-4 h-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer
      id="footer"
      className="relative bg-[#090807] text-[#F4EBDD] flex flex-col justify-between overflow-hidden cinema-grain border-t border-[#C5A477]/18"
    >
      {/* Clean Espresso & Champagne Gold Ambient Glow (No Background Image) */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 55% at 50% 45%, rgba(23,17,14,0.95) 0%, rgba(9,8,7,1) 78%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 28% 55%, rgba(197,164,119,0.09) 0%, transparent 55%)",
          }}
        />
      </div>

      {/* Upper Reference-Inspired Callout Row */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 pt-24 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.8 }}
          className="grid md:grid-cols-12 gap-8 items-center"
        >
          <div className="md:col-span-3">
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#C5A477]">
              Dine With Us
            </p>
            <p className="text-xs text-[#D8C5A8]/80 mt-2 leading-relaxed">
              {RESTAURANT_INFO.shortAddress}
            </p>
          </div>

          <div className="md:col-span-6">
            <h2 className="font-serif-display text-3xl sm:text-5xl lg:text-[3.4rem] text-[#F4EBDD] leading-[1.08] tracking-tight">
              Savor the evening{" "}
              <span className="block text-[#D8C5A8] italic font-serif-editorial font-normal">
                by the water.
              </span>
            </h2>
          </div>

          <div className="md:col-span-3 flex md:justify-end">
            <SplitButton
              label="Reserve a Table"
              href="#reserve"
              variant="cream"
              icon="plus"
            />
          </div>
        </motion.div>
      </div>

      {/* Monumental Brand Centerpiece (Adapted from Reference Lockup) */}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.85 }}
        className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-10"
      >
        <div className="w-24 h-24 sm:w-32 sm:h-32 lg:w-36 lg:h-36 rounded-full overflow-hidden border-2 border-[#F4EBDD]/75 bg-[#17110E] shadow-[0_0_50px_rgba(197,164,119,0.22)] shrink-0">
          <img
            src="/logo.jpg"
            alt="De Little Venice Crest"
            className="w-full h-full object-cover scale-110"
          />
        </div>

        <p className="font-serif-display text-4xl sm:text-6xl lg:text-7xl xl:text-[5.4rem] tracking-[0.12em] uppercase text-[#F4EBDD]/92 text-center sm:text-left leading-none select-none">
          DE LITTLE VENICE
        </p>
      </motion.div>

      {/* Bottom Ledger Bar */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 pb-8 pt-6 space-y-6">
        {/* Quick Nav + Hairline Motto + Social Icons */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[#D8C5A8] tracking-wide">
            <a href="#gallery-3d" className="hover:text-[#F4EBDD] transition-colors">
              Gallery
            </a>
            <a href="#story" className="hover:text-[#F4EBDD] transition-colors">
              Story
            </a>
            <a href="#showcase" className="hover:text-[#F4EBDD] transition-colors">
              Showcase
            </a>
            <a href="#menu" className="hover:text-[#F4EBDD] transition-colors">
              Menu
            </a>
            <a href="#experience" className="hover:text-[#F4EBDD] transition-colors">
              Atmosphere
            </a>
            <a href="#reserve" className="hover:text-[#F4EBDD] transition-colors">
              Reserve
            </a>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto md:flex-1 max-w-md justify-center">
            <span className="h-px flex-1 bg-[#C5A477]/25" />
            <span className="text-[10px] uppercase tracking-[0.26em] text-[#D8C5A8]/80 whitespace-nowrap">
              {RESTAURANT_INFO.motto}
            </span>
            <span className="h-px flex-1 bg-[#C5A477]/25" />
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href={RESTAURANT_INFO.instagramUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram @delittlevenice"
              className="w-8 h-8 rounded-[3px] bg-[#F4EBDD] text-[#0B0908] hover:bg-[#C5A477] flex items-center justify-center transition-colors"
            >
              <InstagramIcon className="w-4 h-4" />
            </a>
            <a
              href={RESTAURANT_INFO.googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Google Maps Location"
              className="w-8 h-8 rounded-[3px] bg-[#F4EBDD] text-[#0B0908] hover:bg-[#C5A477] flex items-center justify-center transition-colors"
            >
              <MapPin className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Address, Hours, Phones & Copyright */}
        <div className="pt-5 border-t border-[#C5A477]/15 flex flex-col lg:flex-row items-center justify-between gap-4 text-[10px] uppercase tracking-[0.18em] text-[#D8C5A8]/65 text-center lg:text-left">
          <p>
            © {new Date().getFullYear()} {RESTAURANT_INFO.legalName}. ALL RIGHTS RESERVED.
          </p>
          <p>
            LUNCH 11:30 AM – 3:00 PM • DINNER 6:30 PM – 10:30 PM •{" "}
            <a href="tel:+919687403000" className="hover:text-[#F4EBDD]">
              +91 96874 03000
            </a>{" "}
            /{" "}
            <a href="tel:+919687404000" className="hover:text-[#F4EBDD]">
              +91 96874 04000
            </a>
          </p>
          <p>{RESTAURANT_INFO.shortAddress}</p>
        </div>
      </div>
    </footer>
  );
}
