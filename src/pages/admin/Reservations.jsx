import { useState, useEffect, useMemo } from "react";
import {
  Search,
  Calendar,
  Eye,
  Check,
  XCircle,
  CheckCheck,
  Ban,
  X,
  CalendarClock,
} from "lucide-react";
import {
  RESERVATION_STATUSES,
  getAdminReservations,
  updateReservation,
} from "../../services/reservationService";
import { formatDateDisplay, formatDateTimeDisplay } from "../../utils/formatters";
import { useToast } from "../../context/ToastContext";
import AdminLoadingSkeleton from "../../components/shared/AdminLoadingSkeleton";
import StatusBadge from "../../components/shared/StatusBadge";

export default function Reservations() {
  const toast = useToast();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");

  const [selected, setSelected] = useState(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getAdminReservations();
      setReservations(data);
    } catch (err) {
      toast.error(err.message || "Failed to load reservations.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reservations.filter((r) => {
      if (statusFilter !== "All" && r.status !== statusFilter) return false;
      if (dateFilter && r.reservation_date !== dateFilter) return false;
      if (!q) return true;
      return (
        r.customer_name.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q) ||
        (r.email || "").toLowerCase().includes(q) ||
        (r.dining_zone || "").toLowerCase().includes(q)
      );
    });
  }, [reservations, search, statusFilter, dateFilter]);

  const handleStatusChange = async (resItem, newStatus, notes) => {
    setUpdatingId(resItem.id);
    try {
      const updated = await updateReservation(resItem.id, {
        status: newStatus,
        admin_notes: notes !== undefined ? notes : resItem.admin_notes,
      });
      setReservations((prev) =>
        prev.map((r) => (r.id === resItem.id ? updated : r))
      );
      if (selected?.id === resItem.id) {
        setSelected(updated);
      }
      toast.success(`${resItem.customer_name}'s reservation marked ${newStatus}.`);
    } catch (err) {
      toast.error(err.message || "Failed to update reservation status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const openDetails = (resItem) => {
    setSelected(resItem);
    setAdminNotes(resItem.admin_notes || "");
  };

  if (loading) return <AdminLoadingSkeleton rows={6} />;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.24em] text-[#8C7052]">
          Guest Hospitality Desk
        </p>
        <h1 className="font-serif-display text-3xl text-[#17110E] mt-1">
          Reservations ({reservations.length})
        </h1>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-[#FAF6EE] border border-[#D8C5A8] p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-[#8C7052] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, phone, email, or zone..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-[#D8C5A8] text-xs text-[#17110E] focus:outline-none focus:border-[#C5A477]"
          />
        </div>

        <div className="md:col-span-3 relative">
          <Calendar className="w-4 h-4 text-[#8C7052] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-full pl-10 pr-3 py-2 rounded-xl bg-white border border-[#D8C5A8] text-xs text-[#17110E] focus:outline-none focus:border-[#C5A477]"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D8C5A8] text-xs text-[#17110E] focus:outline-none focus:border-[#C5A477]"
          >
            <option value="All">All Statuses</option>
            {RESERVATION_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-1 flex items-center">
          {(search || dateFilter || statusFilter !== "All") && (
            <button
              onClick={() => {
                setSearch("");
                setDateFilter("");
                setStatusFilter("All");
              }}
              className="w-full py-2 rounded-xl border border-[#D8C5A8] bg-white text-xs text-[#8C7052] hover:text-[#17110E] cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-[#FAF6EE] border border-[#D8C5A8] overflow-hidden shadow-sm">
        {filtered.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <CalendarClock className="w-8 h-8 text-[#8C7052] mx-auto" />
            <p className="font-serif-editorial text-2xl text-[#17110E]">
              No reservations found
            </p>
            <p className="text-xs text-[#8C7052]">
              Public bookings submitted from the website appear here in real time.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#17110E] text-[#D8C5A8] text-[10px] uppercase tracking-[0.2em]">
                  <th className="py-3.5 px-4">Guest</th>
                  <th className="py-3.5 px-4">Date & Time</th>
                  <th className="py-3.5 px-4">Party & Zone</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Quick Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8C5A8]/60 text-xs">
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-white/70">
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-sm text-[#17110E]">
                        {r.customer_name}
                      </p>
                      <p className="text-[11px] text-[#8C7052]">
                        {r.phone}
                        {r.email ? ` • ${r.email}` : ""}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <p className="font-medium text-[#17110E]">
                        {formatDateDisplay(r.reservation_date)}
                      </p>
                      <p className="text-[11px] text-[#8C7052]">
                        {r.reservation_time}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-[#17110E]">
                        {r.party_size}
                        {r.is_jain_requested ? " • Jain" : ""}
                      </p>
                      <p className="text-[11px] text-[#8C7052]">
                        {r.dining_zone}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge label={r.status} />
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => openDetails(r)}
                          className="p-2 rounded-lg bg-white border border-[#D8C5A8] hover:border-[#C5A477] cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          disabled={updatingId === r.id || r.status === "Confirmed"}
                          onClick={() => handleStatusChange(r, "Confirmed")}
                          className="p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 disabled:opacity-35 cursor-pointer"
                          title="Confirm"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          disabled={updatingId === r.id || r.status === "Rejected"}
                          onClick={() => handleStatusChange(r, "Rejected")}
                          className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-800 hover:bg-red-100 disabled:opacity-35 cursor-pointer"
                          title="Reject"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                        </button>
                        <button
                          disabled={updatingId === r.id || r.status === "Completed"}
                          onClick={() => handleStatusChange(r, "Completed")}
                          className="p-2 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 hover:bg-sky-100 disabled:opacity-35 cursor-pointer"
                          title="Mark Completed"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                        </button>
                        <button
                          disabled={updatingId === r.id || r.status === "Cancelled"}
                          onClick={() => handleStatusChange(r, "Cancelled")}
                          className="p-2 rounded-lg bg-stone-100 border border-stone-300 text-stone-700 hover:bg-stone-200 disabled:opacity-35 cursor-pointer"
                          title="Cancel"
                        >
                          <Ban className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Reservation Details Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-[#090807]/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-[#FAF6EE] border border-[#D8C5A8] shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 bg-[#17110E] text-[#F4EBDD] flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#C5A477]">
                  Reservation Details
                </p>
                <h2 className="font-serif-display text-xl mt-0.5">
                  {selected.customer_name}
                </h2>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="text-[#D8C5A8] hover:text-[#F4EBDD] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-white border border-[#D8C5A8]">
                <div>
                  <span className="text-[#8C7052] block">Status</span>
                  <div className="mt-1">
                    <StatusBadge label={selected.status} />
                  </div>
                </div>
                <div>
                  <span className="text-[#8C7052] block">Submitted</span>
                  <span className="font-medium text-[#17110E]">
                    {formatDateTimeDisplay(selected.created_at)}
                  </span>
                </div>
                <div>
                  <span className="text-[#8C7052] block">Phone</span>
                  <span className="font-medium text-[#17110E]">
                    {selected.phone}
                  </span>
                </div>
                <div>
                  <span className="text-[#8C7052] block">Email</span>
                  <span className="font-medium text-[#17110E]">
                    {selected.email || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-[#8C7052] block">Date & Shift</span>
                  <span className="font-medium text-[#17110E]">
                    {formatDateDisplay(selected.reservation_date)} •{" "}
                    {selected.reservation_time}
                  </span>
                </div>
                <div>
                  <span className="text-[#8C7052] block">Party & Zone</span>
                  <span className="font-medium text-[#17110E]">
                    {selected.party_size} ({selected.dining_zone})
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-white border border-[#D8C5A8]">
                <span className="text-[#8C7052] block mb-1">
                  Special Requests / Dietary
                </span>
                <p className="text-[#17110E]">
                  {selected.is_jain_requested ? "[Jain Kitchen Requested] " : ""}
                  {selected.special_requests || "None"}
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-medium uppercase tracking-wider text-[#17110E]/75 mb-1.5">
                  Internal Reception Notes
                </label>
                <textarea
                  rows={2}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Table assignment, confirmation call notes..."
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D8C5A8] text-[#17110E]"
                />
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {RESERVATION_STATUSES.map((st) => (
                  <button
                    key={st}
                    disabled={updatingId === selected.id}
                    onClick={() => handleStatusChange(selected, st, adminNotes)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-medium border cursor-pointer transition-colors ${
                      selected.status === st
                        ? "bg-[#17110E] text-[#F4EBDD] border-[#17110E]"
                        : "bg-white border-[#D8C5A8] text-[#17110E] hover:border-[#C5A477]"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
