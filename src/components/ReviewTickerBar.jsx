import { useRestaurantData } from "../context/RestaurantDataContext";

export default function ReviewTickerBar() {
  const { settings } = useRestaurantData();

  const rating = settings?.rating || 4.3;
  const totalReviews = Number(settings?.total_reviews || 2145).toLocaleString();

  const items = [
    `${rating}★ GOOGLE RATED (${totalReviews}+ REVIEWS)`,
    `“WONDERFUL FOR FAMILY & CORPORATE EVENTS” — RAGHAV PATEL`,
    `POOLSIDE SUNKEN PODS & WATER DINING`,
    `100% PURE VEGETARIAN • JAIN KITCHEN AVAILABLE`,
    `TRIPLE SAUCE PASTA SIZZLER & HAND-STRETCHED PIZZAS`,
    `GRAND CHANDELIER HALL • UP TO 700 GUESTS`,
    `LASKANA–KAMREJ HIGHWAY, SURAT`,
  ];

  const track = [...items, ...items];

  return (
    <div className="relative w-full bg-[#FAF4E8] text-[#17110E] border-t border-[#C5A477]/45 border-b-[4px] border-b-[#17110E] overflow-hidden select-none marquee-group">
      {/* Left & Right Soft Edge Fades */}
      <div className="absolute inset-y-0 left-0 w-12 sm:w-24 bg-gradient-to-r from-[#FAF4E8] to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-12 sm:w-24 bg-gradient-to-l from-[#FAF4E8] to-transparent z-10 pointer-events-none" />

      <div className="py-3.5 sm:py-4 flex items-center w-max animate-marquee-left">
        {track.map((text, idx) => (
          <div
            key={`${idx}-${text.slice(0, 14)}`}
            className="inline-flex items-center gap-6 sm:gap-8 pr-6 sm:pr-8 whitespace-nowrap"
          >
            <span
              className="w-2 h-2 rounded-full bg-[#B48347] shrink-0"
              aria-hidden="true"
            />
            <span className="text-[11px] sm:text-[13px] font-bold uppercase tracking-[0.22em] text-[#17110E]">
              {text}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
