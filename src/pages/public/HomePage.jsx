import { useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import Navbar from "../../components/Navbar";
import Hero from "../../components/Hero";
import SignatureGallery3D from "../../components/SignatureGallery3D";
import StorytellingSection from "../../components/StorytellingSection";
import FoodSliderSection from "../../components/FoodSliderSection";
import MenuSection from "../../components/MenuSection";
import FullMenuModal from "../../components/FullMenuModal";
import ExperienceSection from "../../components/ExperienceSection";
import ReviewsSection from "../../components/ReviewsSection";
import ReservationSection from "../../components/ReservationSection";
import ContactSection from "../../components/ContactSection";
import Footer from "../../components/Footer";

export default function HomePage() {
  const [fullMenuOpen, setFullMenuOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <div className="min-h-screen bg-[#090807] text-[#F4EBDD]">
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#C5A477] via-[#F4EBDD] to-[#C5A477] origin-left z-50 pointer-events-none"
      />

      <Navbar />

      <main>
        <Hero />
        <SignatureGallery3D />
        <StorytellingSection />
        <FoodSliderSection />
        <MenuSection onOpenFullMenu={() => setFullMenuOpen(true)} />
        <ExperienceSection />
        <ReviewsSection />
        <ReservationSection />
        <ContactSection />
      </main>

      <Footer />

      <FullMenuModal
        isOpen={fullMenuOpen}
        onClose={() => setFullMenuOpen(false)}
      />
    </div>
  );
}
