import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import SplitButton from "./SplitButton";
import { useRestaurantData } from "../context/RestaurantDataContext";
import { formatInstagramHandle } from "../utils/formatters";

const CURRENT_YEAR = new Date().getFullYear();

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

function YouTubeIcon({ className = "w-4 h-4" }) {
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
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <polygon points="10 15 15 12 10 9 10 15" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function Footer() {
  const { settings } = useRestaurantData();
  const hours = Array.isArray(settings.opening_hours) ? settings.opening_hours : [];
  const instagramUrl =
    settings.instagram_url || "https://www.instagram.com/delittlevenice/";
  const instagramHandle = formatInstagramHandle(instagramUrl);
  const youtubeUrl =
    settings.youtube_url || "https://www.youtube.com/channel/UCFTPtcYiW4zs6jSOdDSjP6g";

  return (
    <footer
      id="footer"
      className="relative bg-[#090807] text-[#F4EBDD] flex flex-col justify-between overflow-hidden cinema-grain border-t border-[#C5A477]/18"
    >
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
              {settings.short_address}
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
            <Link to="/contact#reserve">
              <SplitButton
                label="Reserve a Table"
                variant="cream"
                icon="plus"
              />
            </Link>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.85 }}
        className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-10"
      >
        <div className="w-24 h-24 sm:w-32 sm:h-32 lg:w-36 lg:h-36 rounded-full overflow-hidden border-2 border-[#F4EBDD]/75 bg-[#17110E] shadow-[0_0_50px_rgba(197,164,119,0.22)] shrink-0">
          <img
            src={settings.logo_url || "/logo.jpg"}
            alt={`${settings.restaurant_name || "De Little Venice"} Crest`}
            className="w-full h-full object-cover scale-110"
          />
        </div>

        <p className="font-serif-display text-4xl sm:text-6xl lg:text-7xl xl:text-[5.4rem] tracking-[0.12em] uppercase text-[#F4EBDD]/92 text-center sm:text-left leading-none select-none">
          {settings.restaurant_name || "DE LITTLE VENICE"}
        </p>
      </motion.div>

      <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 pb-8 pt-6 space-y-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[#D8C5A8] tracking-wide">
            <Link to="/" className="hover:text-[#F4EBDD] transition-colors">
              Home
            </Link>
            <Link to="/menu" className="hover:text-[#F4EBDD] transition-colors">
              Menu
            </Link>
            <Link to="/gallery" className="hover:text-[#F4EBDD] transition-colors">
              Gallery
            </Link>
            <Link to="/reviews" className="hover:text-[#F4EBDD] transition-colors">
              Reviews
            </Link>
            <Link to="/about" className="hover:text-[#F4EBDD] transition-colors">
              About
            </Link>
            <Link to="/contact" className="hover:text-[#F4EBDD] transition-colors">
              Contact & Reserve
            </Link>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto md:flex-1 max-w-md justify-center">
            <span className="h-px flex-1 bg-[#C5A477]/25" />
            <span className="text-[10px] uppercase tracking-[0.26em] text-[#D8C5A8]/80 whitespace-nowrap">
              {settings.motto}
            </span>
            <span className="h-px flex-1 bg-[#C5A477]/25" />
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`Instagram ${instagramHandle}`}
              className="h-8 px-3 rounded-[3px] bg-[#F4EBDD] text-[#0B0908] hover:bg-[#C5A477] inline-flex items-center gap-2 text-xs font-medium tracking-wide transition-colors"
            >
              <InstagramIcon className="w-4 h-4 shrink-0" />
              <span>{instagramHandle}</span>
            </a>
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube Channel"
              className="h-8 px-3 rounded-[3px] bg-[#F4EBDD] text-[#0B0908] hover:bg-[#C5A477] inline-flex items-center gap-1.5 text-xs font-medium tracking-wide transition-colors"
            >
              <YouTubeIcon className="w-4 h-4 shrink-0" />
              <span>YouTube</span>
            </a>
            {settings.google_maps_url && (
              <a
                href={settings.google_maps_url}
                target="_blank"
                rel="noreferrer"
                aria-label="Google Maps Location"
                className="w-8 h-8 rounded-[3px] bg-[#F4EBDD] text-[#0B0908] hover:bg-[#C5A477] flex items-center justify-center transition-colors"
              >
                <MapPin className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>

        {/* Service Hours & Contact (One by One Rows) */}
        <div className="pt-5 border-t border-[#C5A477]/15 flex flex-col items-center lg:items-start gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#D8C5A8]/80 text-center lg:text-left">
          {hours.map((h, idx) => (
            <p key={idx} className="inline-flex items-center gap-2">
              <span className="text-[#C5A477]">{h.label}:</span>
              <span>{h.time}</span>
            </p>
          ))}

          <p className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-2">
            <span className="text-[#C5A477]">Phone:</span>
            <a
              href={`tel:${(settings.contact_number || "").replace(/\s+/g, "")}`}
              className="hover:text-[#F4EBDD] transition-colors"
            >
              {settings.contact_number}
            </a>
            {settings.secondary_phone && (
              <>
                <span className="text-[#C5A477]/60">/</span>
                <a
                  href={`tel:${settings.secondary_phone.replace(/\s+/g, "")}`}
                  className="hover:text-[#F4EBDD] transition-colors"
                >
                  {settings.secondary_phone}
                </a>
              </>
            )}
          </p>
        </div>

        {/* Copyright & Address Row */}
        <div className="pt-4 border-t border-[#C5A477]/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] uppercase tracking-[0.18em] text-[#D8C5A8]/60 text-center sm:text-left">
          <p>
            © {CURRENT_YEAR} {settings.legal_name}. ALL RIGHTS RESERVED.
          </p>
          <p>{settings.short_address}</p>
        </div>
      </div>
    </footer>
  );
}
