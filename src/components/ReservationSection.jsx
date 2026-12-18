import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Users, CheckCircle2, MapPin, Phone } from "lucide-react";
import { DINING_ZONES } from "../data/restaurantData";
import { useRestaurantData } from "../context/RestaurantDataContext";
import { createPublicReservation } from "../services/reservationService";
import { useToast } from "../context/ToastContext";
import SplitButton from "./SplitButton";

export default function ReservationSection() {
  const { settings } = useRestaurantData();
  const toast = useToast();

  const [zone, setZone] = useState(DINING_ZONES[0].name);
  const [shift, setShift] = useState("Dinner • 7:30 PM");
  const [guests, setGuests] = useState("4 Guests");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [jain, setJain] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      await createPublicReservation({
        customer_name: name,
        email,
        phone,
        reservation_date: date,
        reservation_time: shift,
        party_size: guests,
        dining_zone: zone,
        special_requests: specialRequests,
        is_jain_requested: jain,
      });
      setSubmitted(true);
      toast.success("Reservation request submitted!");
    } catch (err) {
      const msg = err.message || "Could not submit reservation request.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const hours = Array.isArray(settings.opening_hours) ? settings.opening_hours : [];

  return (
    <section
      id="reserve"
      className="relative bg-[#17110E] text-[#F4EBDD] py-24 sm:py-32 overflow-hidden cinema-grain border-t border-[#C5A477]/15"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7 }}
          className="text-center max-w-2xl mx-auto mb-14"
        >
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#C5A477] mb-3">
            06 / Reservations
          </p>
          <h2 className="font-serif-display text-3xl sm:text-5xl text-[#F4EBDD]">
            Reserve Your{" "}
            <span className="italic font-serif-editorial font-normal text-[#C5A477]">
              Evening Table
            </span>
          </h2>
          <p className="text-sm sm:text-base text-[#D8C5A8]/80 mt-4 leading-relaxed">
            Book a sunken poolside pod, underwater pavilion table, or chandelier dining suite in
            advance — especially for weekend dinners.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-12 gap-8 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-7 rounded-2xl bg-[#0B0908]/90 border border-[#C5A477]/25 p-6 sm:p-9 shadow-2xl"
          >
            <AnimatePresence mode="wait">
              {!submitted ? (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubmit}
                  className="space-y-5"
                >
                  {errorMsg && (
                    <div className="p-3 rounded-xl bg-red-950/60 border border-red-400/40 text-xs text-red-200">
                      {errorMsg}
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.24em] text-[#C5A477] mb-3">
                      Select Dining Zone
                    </label>
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      {DINING_ZONES.map((z) => {
                        const active = zone === z.name;
                        return (
                          <button
                            type="button"
                            key={z.id}
                            onClick={() => setZone(z.name)}
                            className={`text-left px-4 py-3 rounded-xl border transition-all cursor-pointer ${
                              active
                                ? "bg-[#1E1612] border-[#C5A477] text-[#F4EBDD]"
                                : "bg-[#17110E]/60 border-[#C5A477]/18 text-[#D8C5A8]/75 hover:border-[#C5A477]/45"
                            }`}
                          >
                            <p className="font-serif-editorial text-lg leading-tight">{z.name}</p>
                            <p className="text-[11px] text-[#C5A477]/80 mt-0.5">{z.note}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.22em] text-[#C5A477] mb-1.5">
                        Date
                      </label>
                      <div className="relative">
                        <Calendar className="w-4 h-4 text-[#C5A477] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="date"
                          value={date}
                          onChange={(e) => setDate(e.target.value)}
                          required
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#17110E] border border-[#C5A477]/25 text-xs text-[#F4EBDD] focus:outline-none focus:border-[#C5A477]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.22em] text-[#C5A477] mb-1.5">
                        Service Shift
                      </label>
                      <select
                        value={shift}
                        onChange={(e) => setShift(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl bg-[#17110E] border border-[#C5A477]/25 text-xs text-[#F4EBDD] focus:outline-none focus:border-[#C5A477]"
                      >
                        <option>Lunch • 12:30 PM</option>
                        <option>Lunch • 1:45 PM</option>
                        <option>Dinner • 7:30 PM</option>
                        <option>Dinner • 8:30 PM</option>
                        <option>Dinner • 9:30 PM</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.22em] text-[#C5A477] mb-1.5">
                        Guests
                      </label>
                      <div className="relative">
                        <Users className="w-4 h-4 text-[#C5A477] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <select
                          value={guests}
                          onChange={(e) => setGuests(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#17110E] border border-[#C5A477]/25 text-xs text-[#F4EBDD] focus:outline-none focus:border-[#C5A477]"
                        >
                          <option>2 Guests</option>
                          <option>4 Guests</option>
                          <option>6 Guests</option>
                          <option>8–12 Guests</option>
                          <option>20+ Banquet Inquiry</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.22em] text-[#C5A477] mb-1.5">
                        Guest Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#17110E] border border-[#C5A477]/25 text-xs text-[#F4EBDD] placeholder:text-[#D8C5A8]/40 focus:outline-none focus:border-[#C5A477]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.22em] text-[#C5A477] mb-1.5">
                        Phone / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#17110E] border border-[#C5A477]/25 text-xs text-[#F4EBDD] placeholder:text-[#D8C5A8]/40 focus:outline-none focus:border-[#C5A477]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.22em] text-[#C5A477] mb-1.5">
                        Email (Optional)
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="guest@example.com"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#17110E] border border-[#C5A477]/25 text-xs text-[#F4EBDD] placeholder:text-[#D8C5A8]/40 focus:outline-none focus:border-[#C5A477]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.22em] text-[#C5A477] mb-1.5">
                      Special Requests (Occasion, Seating, Allergies)
                    </label>
                    <input
                      type="text"
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      placeholder="Anniversary table decoration, high chair, etc."
                      className="w-full px-4 py-2.5 rounded-xl bg-[#17110E] border border-[#C5A477]/25 text-xs text-[#F4EBDD] placeholder:text-[#D8C5A8]/40 focus:outline-none focus:border-[#C5A477]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <button
                      type="button"
                      onClick={() => setJain((v) => !v)}
                      className={`px-4 py-2 rounded-full border text-[11px] uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                        jain
                          ? "bg-[#C5A477]/20 border-[#C5A477] text-[#F4EBDD]"
                          : "bg-transparent border-[#C5A477]/25 text-[#D8C5A8]/75"
                      }`}
                    >
                      {jain ? "Jain Preparation Noted ✓" : "Request Jain Preparation"}
                    </button>

                    <SplitButton
                      type="submit"
                      disabled={submitting}
                      label={submitting ? "Submitting..." : "Confirm Table Request"}
                      variant="cream"
                      icon="plus"
                    />
                  </div>
                </motion.form>
              ) : (
                <motion.div
                  key="confirmed"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-10 text-center space-y-5"
                >
                  <CheckCircle2 className="w-10 h-10 text-[#C5A477] mx-auto" />
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.26em] text-[#C5A477]">
                      Reservation Request Received
                    </p>
                    <h3 className="font-serif-display text-3xl text-[#F4EBDD] mt-1">
                      Benvenuto, {name}
                    </h3>
                  </div>
                  <div className="max-w-md mx-auto rounded-xl border border-[#C5A477]/25 bg-[#17110E] p-5 text-xs space-y-2 text-left text-[#D8C5A8]">
                    <p>
                      <span className="text-[#C5A477] uppercase tracking-wider">Zone:</span> {zone}
                    </p>
                    <p>
                      <span className="text-[#C5A477] uppercase tracking-wider">When:</span> {date} •{" "}
                      {shift}
                    </p>
                    <p>
                      <span className="text-[#C5A477] uppercase tracking-wider">Party:</span>{" "}
                      {guests}
                      {jain ? " (Jain Kitchen)" : ""}
                    </p>
                    <p>
                      <span className="text-[#C5A477] uppercase tracking-wider">Status:</span> Pending Reception Confirmation
                    </p>
                  </div>
                  <p className="text-xs text-[#D8C5A8]/75 max-w-md mx-auto">
                    For immediate weekend confirmation, reach our reception directly at{" "}
                    <a
                      href={`tel:${(settings.contact_number || "+919687403000").replace(/\s+/g, "")}`}
                      className="text-[#C5A477] underline"
                    >
                      {settings.contact_number || "+91 96874 03000"}
                    </a>
                    .
                  </p>
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setSpecialRequests("");
                    }}
                    className="px-5 py-2 border border-[#C5A477]/35 text-[11px] uppercase tracking-[0.2em] text-[#F4EBDD] hover:bg-[#17110E] cursor-pointer"
                  >
                    New Reservation Request
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.75, delay: 0.1 }}
            className="lg:col-span-5 rounded-2xl bg-[#0B0908]/90 border border-[#C5A477]/25 p-6 sm:p-8 flex flex-col justify-between space-y-6"
          >
            <div className="space-y-5">
              <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#C5A477]/25">
                <img
                  src="/images/ambience/pool-pavilion-dusk.jpg"
                  alt="De Little Venice dusk poolside dining pavilion"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-[0.26em] text-[#C5A477]">
                  Hospitality Desk
                </p>
                <h3 className="font-serif-display text-2xl text-[#F4EBDD] mt-1">
                  Laskana • Surat
                </h3>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-[#D8C5A8]/85">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#C5A477] shrink-0 mt-0.5" />
                  <p className="leading-relaxed">{settings.address}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#C5A477] shrink-0" />
                  <div className="flex flex-wrap gap-3">
                    <a
                      href={`tel:${(settings.contact_number || "+919687403000").replace(/\s+/g, "")}`}
                      className="hover:text-[#C5A477]"
                    >
                      {settings.contact_number}
                    </a>
                    {settings.secondary_phone && (
                      <>
                        <span className="text-[#C5A477]">•</span>
                        <a
                          href={`tel:${settings.secondary_phone.replace(/\s+/g, "")}`}
                          className="hover:text-[#C5A477]"
                        >
                          {settings.secondary_phone}
                        </a>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#C5A477]/15 flex flex-wrap items-center justify-between gap-2 text-xs text-[#D8C5A8]/75">
              {hours.slice(0, 2).map((h, i) => (
                <span key={i}>{h.time}</span>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
