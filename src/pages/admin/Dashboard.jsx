import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  UtensilsCrossed,
  CheckCircle2,
  FolderKanban,
  Images,
  CalendarClock,
  MessageSquare,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { getDashboardAnalytics } from "../../services/dashboardService";
import { formatDateDisplay } from "../../utils/formatters";
import AdminLoadingSkeleton from "../../components/shared/AdminLoadingSkeleton";
import StatusBadge from "../../components/shared/StatusBadge";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getDashboardAnalytics();
      setData(res);
    } catch (err) {
      setError(err.message || "Failed to load dashboard metrics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) return <AdminLoadingSkeleton rows={6} />;

  if (error) {
    return (
      <div className="rounded-2xl bg-red-50 border border-red-200 p-6 text-red-900 space-y-3">
        <p className="text-sm font-medium">{error}</p>
        <button
          onClick={loadData}
          className="px-4 py-2 rounded-xl bg-[#17110E] text-[#F4EBDD] text-xs cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  const { totals, categoryBreakdown, statusCounts, recentReservations, recentMessages } =
    data;

  const cards = [
    {
      label: "Total Menu Items",
      value: totals.totalMenuItems,
      icon: UtensilsCrossed,
      to: "/admin/menu",
      accent: "bg-[#17110E] text-[#C5A477]",
    },
    {
      label: "Available Dishes",
      value: totals.availableDishes,
      icon: CheckCircle2,
      to: "/admin/menu",
      accent: "bg-emerald-900 text-emerald-100",
    },
    {
      label: "Total Categories",
      value: totals.totalCategories,
      icon: FolderKanban,
      to: "/admin/categories",
      accent: "bg-[#8C7052] text-[#F4EBDD]",
    },
    {
      label: "Gallery Images",
      value: totals.galleryImages,
      icon: Images,
      to: "/admin/gallery",
      accent: "bg-[#17110E] text-[#C5A477]",
    },
    {
      label: "New Reservations",
      value: totals.newReservations,
      icon: CalendarClock,
      to: "/admin/reservations",
      accent: "bg-amber-800 text-amber-50",
    },
    {
      label: "Unread Messages",
      value: totals.unreadMessages,
      icon: MessageSquare,
      to: "/admin/messages",
      accent: "bg-[#090807] text-[#C5A477]",
    },
  ];

  const maxCategoryCount = Math.max(
    1,
    ...categoryBreakdown.map((c) => c.count)
  );
  const totalRes = Math.max(
    1,
    Object.values(statusCounts).reduce((a, b) => a + b, 0)
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#8C7052]">
            Live Supabase Telemetry
          </p>
          <h1 className="font-serif-display text-3xl text-[#17110E] mt-1">
            Restaurant Overview
          </h1>
        </div>
        <button
          onClick={loadData}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#D8C5A8] hover:border-[#C5A477] text-xs font-medium text-[#17110E] cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 text-[#8C7052]" />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* 6 Overview Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="group rounded-2xl bg-[#FAF6EE] border border-[#D8C5A8] hover:border-[#C5A477] p-5 shadow-sm hover:shadow-md transition-all flex items-center justify-between gap-4"
            >
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#8C7052]">
                  {card.label}
                </p>
                <p className="font-serif-display text-3xl sm:text-4xl text-[#17110E] mt-1.5 tabular-nums">
                  {card.value}
                </p>
              </div>
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${card.accent}`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Menu Distribution by Category */}
        <div className="lg:col-span-7 rounded-2xl bg-[#FAF6EE] border border-[#D8C5A8] p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#D8C5A8]/60 pb-3">
            <div>
              <h2 className="font-serif-display text-xl text-[#17110E]">
                Dishes by Category
              </h2>
              <p className="text-xs text-[#8C7052]">
                Live distribution across active & ledger categories
              </p>
            </div>
            <Link
              to="/admin/menu"
              className="text-xs text-[#8C7052] hover:text-[#17110E] inline-flex items-center gap-1"
            >
              <span>Manage Menu</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {categoryBreakdown.map((cat) => {
              const pct = Math.round((cat.count / maxCategoryCount) * 100);
              return (
                <div key={cat.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#17110E] flex items-center gap-2">
                      {cat.name}
                      {!cat.is_enabled && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-stone-200 text-stone-600">
                          Disabled
                        </span>
                      )}
                    </span>
                    <span className="tabular-nums text-[#8C7052] font-medium">
                      {cat.count} dishes
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#EFE4D2] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#17110E] to-[#C5A477] transition-all duration-500"
                      style={{ width: `${Math.max(pct, cat.count > 0 ? 6 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Reservation Status Breakdown */}
        <div className="lg:col-span-5 rounded-2xl bg-[#FAF6EE] border border-[#D8C5A8] p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#D8C5A8]/60 pb-3">
            <div>
              <h2 className="font-serif-display text-xl text-[#17110E]">
                Reservation Status
              </h2>
              <p className="text-xs text-[#8C7052]">
                Real-time booking pipeline
              </p>
            </div>
            <Link
              to="/admin/reservations"
              className="text-xs text-[#8C7052] hover:text-[#17110E] inline-flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3.5">
            {Object.entries(statusCounts).map(([status, count]) => {
              const pct = Math.round((count / totalRes) * 100);
              return (
                <div
                  key={status}
                  className="p-3 rounded-xl bg-white border border-[#D8C5A8]/60 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <StatusBadge label={status} />
                    <span className="text-xs text-[#8C7052]">{pct}%</span>
                  </div>
                  <span className="font-serif-display text-xl text-[#17110E] tabular-nums">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Activity Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Reservations */}
        <div className="rounded-2xl bg-[#FAF6EE] border border-[#D8C5A8] p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#D8C5A8]/60 pb-3">
            <h2 className="font-serif-display text-xl text-[#17110E]">
              Recent Table Requests
            </h2>
            <Link
              to="/admin/reservations"
              className="text-xs text-[#8C7052] hover:text-[#17110E]"
            >
              Manage →
            </Link>
          </div>

          {recentReservations.length === 0 ? (
            <p className="text-sm text-[#8C7052] py-6 text-center">
              No reservations submitted yet.
            </p>
          ) : (
            <div className="divide-y divide-[#D8C5A8]/50">
              {recentReservations.map((r) => (
                <div
                  key={r.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#17110E] truncate">
                      {r.customer_name}
                    </p>
                    <p className="text-xs text-[#8C7052] truncate">
                      {formatDateDisplay(r.reservation_date)} •{" "}
                      {r.reservation_time} • {r.party_size}
                    </p>
                  </div>
                  <StatusBadge label={r.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Customer Messages */}
        <div className="rounded-2xl bg-[#FAF6EE] border border-[#D8C5A8] p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#D8C5A8]/60 pb-3">
            <h2 className="font-serif-display text-xl text-[#17110E]">
              Recent Customer Messages
            </h2>
            <Link
              to="/admin/messages"
              className="text-xs text-[#8C7052] hover:text-[#17110E]"
            >
              Inbox →
            </Link>
          </div>

          {recentMessages.length === 0 ? (
            <p className="text-sm text-[#8C7052] py-6 text-center">
              No customer messages yet.
            </p>
          ) : (
            <div className="divide-y divide-[#D8C5A8]/50">
              {recentMessages.map((m) => (
                <div
                  key={m.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#17110E] truncate">
                      {m.subject}
                    </p>
                    <p className="text-xs text-[#8C7052] truncate">
                      {m.customer_name} ({m.email})
                    </p>
                  </div>
                  <StatusBadge label={m.is_read ? "Read" : "Unread"} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
