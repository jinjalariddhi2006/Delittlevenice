import { useState, useRef } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { STORY_CHAPTERS } from "../data/restaurantData";

export default function StorytellingSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = STORY_CHAPTERS[activeIdx];

  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const archY = useTransform(scrollYProgress, [0, 1], [35, -35]);

  return (
    <section
      id="story"
      ref={sectionRef}
      className="relative bg-[#17110E] text-[#F4EBDD] py-24 sm:py-32 overflow-hidden cinema-grain border-t border-[#C5A477]/15"
    >
      {/* Subtle architectural dark vertical seam inspired by Reference 2 */}
      <div className="hidden lg:block absolute inset-y-0 left-1/2 w-px bg-[#C5A477]/12 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        {/* Top Header */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7 }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#C5A477] mb-3">
            02 / Editorial Story
          </p>
          <h2 className="font-serif-display text-3xl sm:text-5xl lg:text-[3.5rem] text-[#F4EBDD] leading-tight">
            An Experience{" "}
            <span className="italic font-serif-editorial font-normal text-[#C5A477]">
              Beyond the Plate.
            </span>
          </h2>
        </motion.div>

        {/* Asymmetrical Museum Editorial Spread (Inspired by Reference Image 2) */}
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left Column: Arched Water-Reflection Anchor + Chapter Scrubber */}
          <div className="lg:col-span-5 space-y-8">
            <motion.div
              style={{ y: archY }}
              className="relative mx-auto max-w-sm"
            >
              {/* Glowing Venetian Arch inspired by Panel A of Ref 2 */}
              <div className="relative aspect-[3/4] rounded-t-full rounded-b-lg overflow-hidden border border-[#C5A477]/35 shadow-[0_30px_70px_rgba(0,0,0,0.65)] bg-[#090807]">
                <img
                  src="/images/ambience/golden-water-pods.jpg"
                  alt="Evening reflections over De Little Venice pools"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(9,8,7,0.18) 0%, rgba(9,8,7,0.08) 55%, rgba(9,8,7,0.88) 100%)",
                  }}
                />
                <div className="absolute bottom-6 inset-x-6 text-center">
                  <p className="font-serif-display text-xl sm:text-2xl tracking-[0.14em] uppercase text-[#F4EBDD]">
                    Water, Light & Craft
                  </p>
                  <p className="text-[11px] text-[#C5A477] tracking-[0.2em] uppercase mt-1">
                    Laskana • Surat
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Timeline / Milestone Scrubber inspired by Panel C of Ref 2 */}
            <div className="pt-4">
              <div className="relative flex items-center justify-between border-t border-[#C5A477]/25 pt-4">
                {STORY_CHAPTERS.map((ch, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={ch.id}
                      onClick={() => setActiveIdx(idx)}
                      className="group relative flex flex-col items-center text-center cursor-pointer focus:outline-none"
                    >
                      <span
                        className={`-mt-[22px] mb-3 w-3 h-3 rounded-full transition-all duration-300 ${
                          isActive
                            ? "bg-[#F4EBDD] ring-4 ring-[#C5A477]/35 shadow-[0_0_16px_rgba(197,164,119,0.9)] scale-110"
                            : "bg-[#8C7052]/50 group-hover:bg-[#C5A477]"
                        }`}
                      />
                      <span
                        className={`font-serif-editorial text-lg sm:text-xl transition-colors ${
                          isActive ? "text-[#F4EBDD] font-semibold" : "text-[#F4EBDD]/50"
                        }`}
                      >
                        {ch.marker}
                      </span>
                      <span className="text-[9px] uppercase tracking-[0.18em] text-[#C5A477]/80 mt-0.5 hidden sm:block">
                        {ch.subMarker}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Museum Wall Frame with Brass Picture-Light + Drop-Cap Narrative (Panel B of Ref 2) */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="relative rounded-2xl bg-[#090807]/85 border border-[#C5A477]/22 p-6 sm:p-10 shadow-2xl"
              >
                {/* Chapter Header */}
                <div className="flex items-baseline justify-between gap-4 mb-8">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.24em] text-[#C5A477]">
                      {current.marker} • {current.subMarker}
                    </p>
                    <h3 className="font-serif-display text-2xl sm:text-3xl text-[#F4EBDD] mt-1">
                      {current.heading}
                    </h3>
                  </div>
                  <span className="text-xs text-[#8C7052] tabular-nums">
                    0{activeIdx + 1} / 0{STORY_CHAPTERS.length}
                  </span>
                </div>

                {/* Overhead Brass Gallery Picture-Light + Framed Image */}
                <div className="relative mx-auto max-w-lg mb-8">
                  {/* Slim brass gallery lamp bar */}
                  <div className="mx-auto w-36 h-[3px] rounded-full bg-gradient-to-r from-[#8C7052] via-[#F4EBDD] to-[#8C7052] mb-1 shadow-[0_6px_24px_rgba(197,164,119,0.55)]" />
                  <div
                    className="mx-auto w-56 h-5 -mb-3 pointer-events-none"
                    style={{
                      background:
                        "radial-gradient(ellipse at top, rgba(197,164,119,0.28) 0%, transparent 75%)",
                    }}
                  />

                  <div className="relative aspect-[16/10] overflow-hidden border-[6px] border-[#8C7052]/80 shadow-[0_24px_55px_rgba(0,0,0,0.8)] bg-[#17110E] group">
                    <img
                      src={current.image}
                      alt={current.caption}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <p className="text-center text-[11px] uppercase tracking-[0.2em] text-[#C5A477]/80 mt-3">
                    {current.caption}
                  </p>
                </div>

                {/* Editorial Drop-Cap Paragraph matching Reference 2 Panel B */}
                <p className="text-sm sm:text-base text-[#F4EBDD]/85 leading-[1.85] max-w-2xl mx-auto">
                  <span className="float-left font-serif-display text-5xl sm:text-6xl leading-[0.82] pr-3 pt-1 text-[#C5A477]">
                    {current.dropCap}
                  </span>
                  {current.body}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
