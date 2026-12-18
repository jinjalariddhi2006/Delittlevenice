import Navbar from "../../components/Navbar";
import StorytellingSection from "../../components/StorytellingSection";
import ExperienceSection from "../../components/ExperienceSection";
import Footer from "../../components/Footer";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#090807] text-[#F4EBDD] flex flex-col">
      <Navbar />
      <main className="flex-1 pt-20">
        <StorytellingSection />
        <ExperienceSection />
      </main>
      <Footer />
    </div>
  );
}
