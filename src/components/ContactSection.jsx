import { useState } from "react";
import { Send, CheckCircle2, Mail, MapPin, Phone, Clock, AtSign } from "lucide-react";
import { useRestaurantData } from "../context/RestaurantDataContext";
import { createPublicMessage } from "../services/messageService";
import { useToast } from "../context/ToastContext";
import { formatInstagramHandle } from "../utils/formatters";
import SplitButton from "./SplitButton";

export default function ContactSection() {
  const { settings } = useRestaurantData();
  const toast = useToast();

  const [form, setForm] = useState({
    customer_name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      await createPublicMessage(form);
      setSent(true);
      setForm({
        customer_name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });
      toast.success("Your message has been sent to our hospitality team.");
    } catch (err) {
      const msg = err.message || "Failed to send message.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const hours = Array.isArray(settings.opening_hours) ? settings.opening_hours : [];
  const instagramUrl =
    settings.instagram_url || "https://www.instagram.com/delittlevenice/";
  const instagramHandle = formatInstagramHandle(instagramUrl);

  return (
    <section
      id="contact"
      className="relative bg-[#090807] text-[#F4EBDD] py-20 sm:py-28 border-t border-[#C5A477]/15 cinema-grain"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-[11px] uppercase tracking-[0.28em] text-[#C5A477] mb-3">
                07 / Hospitality & Inquiries
              </p>
              <h2 className="font-serif-display text-3xl sm:text-4xl text-[#F4EBDD]">
                Write to{" "}
                <span className="italic font-serif-editorial font-normal text-[#C5A477]">
                  Our Concierge
                </span>
              </h2>
              <p className="text-sm text-[#D8C5A8]/80 mt-3 leading-relaxed">
                Planning a 700-guest banquet, private family suite, corporate dinner, or custom Jain menu? Send us a direct note.
              </p>
            </div>

            <div className="rounded-2xl bg-[#17110E]/85 border border-[#C5A477]/22 p-6 space-y-4 text-xs sm:text-sm text-[#D8C5A8]/85">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#C5A477] shrink-0 mt-0.5" />
                <div>
                  <p className="leading-relaxed">{settings.address}</p>
                  {settings.google_maps_url && (
                    <a
                      href={settings.google_maps_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] uppercase tracking-wider text-[#C5A477] hover:underline inline-block mt-1.5"
                    >
                      Open in Google Maps →
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#C5A477] shrink-0" />
                <span>
                  {settings.contact_number}
                  {settings.secondary_phone ? ` / ${settings.secondary_phone}` : ""}
                </span>
              </div>

              {settings.email && (
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#C5A477] shrink-0" />
                  <a href={`mailto:${settings.email}`} className="hover:text-[#C5A477]">
                    {settings.email}
                  </a>
                </div>
              )}

              <div className="flex items-center gap-3">
                <AtSign className="w-4 h-4 text-[#C5A477] shrink-0" />
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#C5A477] transition-colors"
                >
                  Instagram: {instagramHandle}
                </a>
              </div>

              {hours.length > 0 && (
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#C5A477] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    {hours.map((h, i) => (
                      <p key={i}>
                        <span className="text-[#F4EBDD]">{h.label}:</span> {h.time}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-[#17110E]/90 border border-[#C5A477]/25 p-6 sm:p-8 shadow-2xl">
            {sent ? (
              <div className="py-10 text-center space-y-4">
                <CheckCircle2 className="w-10 h-10 text-[#C5A477] mx-auto" />
                <h3 className="font-serif-display text-2xl text-[#F4EBDD]">
                  Message Received
                </h3>
                <p className="text-xs sm:text-sm text-[#D8C5A8]/80 max-w-md mx-auto">
                  Thank you for reaching out to {settings.restaurant_name}. Our hospitality desk will respond shortly.
                </p>
                <button
                  onClick={() => setSent(false)}
                  className="px-5 py-2 border border-[#C5A477]/35 text-[11px] uppercase tracking-[0.2em] text-[#F4EBDD] hover:bg-[#090807] cursor-pointer"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {errorMsg && (
                  <div className="p-3 rounded-xl bg-red-950/60 border border-red-400/40 text-xs text-red-200">
                    {errorMsg}
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.22em] text-[#C5A477] mb-1.5">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.customer_name}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, customer_name: e.target.value }))
                      }
                      placeholder="Full name"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#090807] border border-[#C5A477]/25 text-xs text-[#F4EBDD] placeholder:text-[#D8C5A8]/40 focus:outline-none focus:border-[#C5A477]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.22em] text-[#C5A477] mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, email: e.target.value }))
                      }
                      placeholder="you@example.com"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#090807] border border-[#C5A477]/25 text-xs text-[#F4EBDD] placeholder:text-[#D8C5A8]/40 focus:outline-none focus:border-[#C5A477]"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.22em] text-[#C5A477] mb-1.5">
                      Phone (Optional)
                    </label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, phone: e.target.value }))
                      }
                      placeholder="+91 98XXX XXXXX"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#090807] border border-[#C5A477]/25 text-xs text-[#F4EBDD] placeholder:text-[#D8C5A8]/40 focus:outline-none focus:border-[#C5A477]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.22em] text-[#C5A477] mb-1.5">
                      Subject *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.subject}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, subject: e.target.value }))
                      }
                      placeholder="Banquet inquiry, private event..."
                      className="w-full px-4 py-2.5 rounded-xl bg-[#090807] border border-[#C5A477]/25 text-xs text-[#F4EBDD] placeholder:text-[#D8C5A8]/40 focus:outline-none focus:border-[#C5A477]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.22em] text-[#C5A477] mb-1.5">
                    Message *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={form.message}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, message: e.target.value }))
                    }
                    placeholder="Share your questions, event date, or dining preferences..."
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090807] border border-[#C5A477]/25 text-xs text-[#F4EBDD] placeholder:text-[#D8C5A8]/40 focus:outline-none focus:border-[#C5A477]"
                  />
                </div>

                <div className="flex items-center justify-end pt-1">
                  <SplitButton
                    type="submit"
                    disabled={submitting}
                    label={submitting ? "Sending..." : "Send Message"}
                    variant="cream"
                    icon="arrow"
                  />
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
