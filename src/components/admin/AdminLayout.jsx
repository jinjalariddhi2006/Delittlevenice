import { useState, useEffect } from "react";
import { NavLink, Outlet, useNavigate, Link } from "react-router-dom";
import {
  LayoutDashboard,
  UtensilsCrossed,
  FolderKanban,
  Images,
  CalendarClock,
  MessageSquare,
  Settings,
  ExternalLink,
  LogOut,
  Bell,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useRestaurantData } from "../../context/RestaurantDataContext";
import { useToast } from "../../context/ToastContext";
import { supabase } from "../../services/supabase/client";

const NAV_ITEMS = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/menu", label: "Menu Management", icon: UtensilsCrossed },
  { to: "/admin/categories", label: "Categories", icon: FolderKanban },
  { to: "/admin/gallery", label: "Gallery Management", icon: Images },
  { to: "/admin/reservations", label: "Reservations", icon: CalendarClock },
  { to: "/admin/messages", label: "Customer Messages", icon: MessageSquare },
  { to: "/admin/settings", label: "Website Settings", icon: Settings },
];

export default function AdminLayout() {
  const { adminProfile, user, signOut } = useAuth();
  const { settings } = useRestaurantData();
  const toast = useToast();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [alerts, setAlerts] = useState({ pendingReservations: 0, unreadMessages: 0 });

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;

    async function loadAlerts() {
      const [resQ, msgQ] = await Promise.all([
        supabase
          .from("reservations")
          .select("id", { count: "exact", head: true })
          .eq("status", "Pending"),
        supabase
          .from("contact_messages")
          .select("id", { count: "exact", head: true })
          .eq("is_read", false),
      ]);
      if (!active) return;
      setAlerts({
        pendingReservations: resQ.count || 0,
        unreadMessages: msgQ.count || 0,
      });
    }

    loadAlerts();

    const channel = supabase
      .channel("admin-alerts-badge")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "reservations" },
        () => loadAlerts()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "contact_messages" },
        () => loadAlerts()
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  const totalAlerts = alerts.pendingReservations + alerts.unreadMessages;

  const handleLogout = async () => {
    await signOut();
    toast.info("Signed out from De Little Venice Admin.");
    navigate("/admin/login", { replace: true });
  };

  const todayFormatted = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const SidebarContent = (
    <div className="h-full flex flex-col bg-[#17110E] text-[#F4EBDD] border-r border-[#C5A477]/20">
      {/* Brand Lockup */}
      <div className="px-6 py-5 border-b border-[#C5A477]/18 flex items-center justify-between gap-3">
        <Link to="/admin/dashboard" className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-[#C5A477]/60 bg-[#090807] shrink-0">
            <img
              src={settings.logo_url || "/logo.jpg"}
              alt={settings.restaurant_name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="font-serif-display text-sm tracking-[0.06em] text-[#F4EBDD] truncate">
              {settings.restaurant_name || "DE LITTLE VENICE"}
            </p>
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#C5A477] mt-0.5">
              Admin Sanctuary
            </p>
          </div>
        </Link>

        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden text-[#D8C5A8] hover:text-[#F4EBDD] cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const badge =
            item.to === "/admin/reservations"
              ? alerts.pendingReservations
              : item.to === "/admin/messages"
                ? alerts.unreadMessages
                : 0;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium tracking-wide transition-all ${
                  isActive
                    ? "bg-[#C5A477] text-[#090807] shadow-md"
                    : "text-[#D8C5A8]/85 hover:bg-[#241B16] hover:text-[#F4EBDD]"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 ${
                        isActive ? "text-[#090807]" : "text-[#C5A477]"
                      }`}
                    />
                    <span>{item.label}</span>
                  </span>
                  {badge > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold tabular-nums ${
                        isActive
                          ? "bg-[#090807] text-[#F4EBDD]"
                          : "bg-[#C5A477]/20 text-[#C5A477] border border-[#C5A477]/35"
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="p-3 border-t border-[#C5A477]/18 space-y-1.5">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs text-[#D8C5A8] hover:bg-[#241B16] hover:text-[#F4EBDD] transition-colors"
        >
          <span className="flex items-center gap-3">
            <ExternalLink className="w-4 h-4 text-[#C5A477]" />
            <span>View Live Website</span>
          </span>
        </a>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs text-red-300/90 hover:bg-red-950/40 hover:text-red-200 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4EBDD] text-[#17110E] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#090807]/70 backdrop-blur-sm flex"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="w-72 max-w-[85vw] h-full"
            onClick={(e) => e.stopPropagation()}
          >
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Dashboard Header */}
        <header className="sticky top-0 z-30 bg-[#FAF6EE]/95 backdrop-blur-md border-b border-[#D8C5A8] px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden w-9 h-9 rounded-xl border border-[#D8C5A8] bg-white flex items-center justify-center text-[#17110E] cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-medium text-[#17110E] truncate">
                Welcome back, {adminProfile?.full_name || "Administrator"}
              </p>
              <p className="text-[11px] text-[#8C7052] truncate">{todayFormatted}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((v) => !v)}
                className="relative w-10 h-10 rounded-xl border border-[#D8C5A8] bg-white hover:border-[#C5A477] flex items-center justify-center text-[#17110E] cursor-pointer transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {totalAlerts > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#17110E] text-[#C5A477] text-[10px] font-semibold flex items-center justify-center">
                    {totalAlerts}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-[#FAF6EE] border border-[#D8C5A8] shadow-2xl p-4 space-y-3 z-40">
                  <div className="flex items-center justify-between border-b border-[#D8C5A8]/60 pb-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#17110E]">
                      Live Notifications
                    </p>
                    <button
                      onClick={() => setNotifOpen(false)}
                      className="text-[#8C7052] hover:text-[#17110E] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <Link
                    to="/admin/reservations"
                    onClick={() => setNotifOpen(false)}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#D8C5A8]/60 hover:border-[#C5A477] text-xs"
                  >
                    <span>Pending Reservations</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-semibold">
                      {alerts.pendingReservations}
                    </span>
                  </Link>
                  <Link
                    to="/admin/messages"
                    onClick={() => setNotifOpen(false)}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#D8C5A8]/60 hover:border-[#C5A477] text-xs"
                  >
                    <span>Unread Customer Messages</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-semibold">
                      {alerts.unreadMessages}
                    </span>
                  </Link>
                </div>
              )}
            </div>

            {/* Admin Profile Pill */}
            <div className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-white border border-[#D8C5A8]">
              <div className="w-7 h-7 rounded-full bg-[#17110E] text-[#C5A477] text-xs font-semibold flex items-center justify-center uppercase">
                {(adminProfile?.full_name || user?.email || "A")[0]}
              </div>
              <div className="leading-tight">
                <p className="text-xs font-medium text-[#17110E]">
                  {adminProfile?.full_name || "Admin"}
                </p>
                <p className="text-[10px] text-[#8C7052] truncate max-w-[150px]">
                  {user?.email}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
