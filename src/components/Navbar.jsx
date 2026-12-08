import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import SplitButton from "./SplitButton";

const NAV_LINKS = [
  { label: "Gallery", href: "#gallery-3d" },
  { label: "Story", href: "#story" },
  { label: "Showcase", href: "#showcase" },
  { label: "Menu", href: "#menu" },
  { label: "Atmosphere", href: "#experience" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 45);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-500 ${
        scrolled
          ? "bg-[#090807]/90 backdrop-blur-md border-b border-[#C5A477]/18 py-3 shadow-[0_14px_40px_rgba(0,0,0,0.65)]"
          : "bg-gradient-to-b from-[#090807]/85 via-[#090807]/35 to-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between gap-4">
        <a href="#hero" className="flex items-center gap-3.5 group">
          <div className="w-11 h-11 rounded-full overflow-hidden border border-[#C5A477]/45 bg-[#17110E] shadow-md group-hover:border-[#C5A477] transition-colors">
            <img
              src="/logo.jpg"
              alt="De Little Venice Logo"
              className="w-full h-full object-cover scale-110"
            />
          </div>
          <div>
            <p className="font-serif-display text-base sm:text-lg tracking-[0.06em] text-[#F4EBDD] leading-none">
              DE LITTLE VENICE
            </p>
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#C5A477] mt-1">
              Laskana • Surat
            </p>
          </div>
        </a>

        <nav className="hidden lg:flex items-center gap-8">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative text-[11px] uppercase tracking-[0.22em] text-[#F4EBDD]/75 hover:text-[#F4EBDD] transition-colors py-1 group"
            >
              {item.label}
              <span className="absolute left-0 bottom-0 w-0 h-px bg-[#C5A477] group-hover:w-full transition-all duration-300" />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden sm:block">
            <SplitButton
              label="Reserve"
              href="#reserve"
              variant="outline"
              icon="plus"
            />
          </div>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden w-10 h-10 border border-[#C5A477]/35 bg-[#17110E]/80 flex items-center justify-center text-[#F4EBDD] cursor-pointer"
            aria-label="Toggle Navigation"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-[#090807]/98 border-b border-[#C5A477]/20 overflow-hidden"
          >
            <div className="px-6 py-6 flex flex-col gap-4">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="font-serif-editorial text-2xl text-[#F4EBDD] hover:text-[#C5A477] transition-colors border-b border-[#C5A477]/15 pb-2.5"
                >
                  {item.label}
                </a>
              ))}
              <div className="pt-2">
                <SplitButton
                  label="Reserve a Table"
                  href="#reserve"
                  onClick={() => setMobileOpen(false)}
                  variant="cream"
                  icon="plus"
                  className="w-full justify-between"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
