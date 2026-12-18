import Navbar from "../../components/Navbar";
import ReservationSection from "../../components/ReservationSection";
import ContactSection from "../../components/ContactSection";
import Footer from "../../components/Footer";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#090807] text-[#F4EBDD] flex flex-col">
      <Navbar />
      <main className="flex-1 pt-20">
        <ReservationSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
