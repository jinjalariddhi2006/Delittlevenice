import { useState, useEffect, useMemo } from "react";
import {
  Search,
  MailOpen,
  Mail,
  Trash2,
  Eye,
  X,
  MessageSquare,
} from "lucide-react";
import {
  getAdminMessages,
  setMessageReadStatus,
  deleteContactMessage,
} from "../../services/messageService";
import { formatDateTimeDisplay } from "../../utils/formatters";
import { useToast } from "../../context/ToastContext";
import AdminLoadingSkeleton from "../../components/shared/AdminLoadingSkeleton";
import ConfirmDialog from "../../components/shared/ConfirmDialog";
import StatusBadge from "../../components/shared/StatusBadge";

export default function Messages() {
  const toast = useToast();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [readFilter, setReadFilter] = useState("all"); // all | unread | read

  const [selected, setSelected] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getAdminMessages();
      setMessages(data);
    } catch (err) {
      toast.error(err.message || "Failed to load customer messages.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return messages.filter((m) => {
      if (readFilter === "unread" && m.is_read) return false;
      if (readFilter === "read" && !m.is_read) return false;
      if (!q) return true;
      return (
        m.customer_name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q)
      );
    });
  }, [messages, search, readFilter]);

  const openMessage = async (msg) => {
    setSelected(msg);
    if (!msg.is_read) {
      try {
        const updated = await setMessageReadStatus(msg.id, true);
        setMessages((prev) =>
          prev.map((m) => (m.id === msg.id ? updated : m))
        );
        setSelected(updated);
      } catch {
        // Non-blocking
      }
    }
  };

  const toggleRead = async (msg) => {
    try {
      const updated = await setMessageReadStatus(msg.id, !msg.is_read);
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? updated : m)));
      if (selected?.id === msg.id) setSelected(updated);
      toast.success(updated.is_read ? "Marked as read." : "Marked as unread.");
    } catch (err) {
      toast.error(err.message || "Failed to update message status.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteContactMessage(deleteTarget.id);
      setMessages((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      if (selected?.id === deleteTarget.id) setSelected(null);
      toast.success("Message deleted.");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.message || "Failed to delete message.");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <AdminLoadingSkeleton rows={6} />;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.24em] text-[#8C7052]">
          Guest Inquiries
        </p>
        <h1 className="font-serif-display text-3xl text-[#17110E] mt-1">
          Customer Messages ({messages.length})
        </h1>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-[#FAF6EE] border border-[#D8C5A8] p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8C7052] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by sender name, email, subject, or message..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-[#D8C5A8] text-xs text-[#17110E] focus:outline-none focus:border-[#C5A477]"
          />
        </div>

        <select
          value={readFilter}
          onChange={(e) => setReadFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-white border border-[#D8C5A8] text-xs text-[#17110E]"
        >
          <option value="all">All Messages</option>
          <option value="unread">Unread Only</option>
          <option value="read">Read Only</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-[#FAF6EE] border border-[#D8C5A8] overflow-hidden shadow-sm">
        {filtered.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <MessageSquare className="w-8 h-8 text-[#8C7052] mx-auto" />
            <p className="font-serif-editorial text-2xl text-[#17110E]">
              Inbox is empty
            </p>
            <p className="text-xs text-[#8C7052]">
              Messages sent via the public Contact page appear here privately.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#17110E] text-[#D8C5A8] text-[10px] uppercase tracking-[0.2em]">
                  <th className="py-3.5 px-4">Sender</th>
                  <th className="py-3.5 px-4">Subject & Preview</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Received</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8C5A8]/60 text-xs">
                {filtered.map((m) => (
                  <tr
                    key={m.id}
                    className={`hover:bg-white/75 ${
                      !m.is_read ? "bg-amber-50/40 font-medium" : ""
                    }`}
                  >
                    <td className="py-3.5 px-4">
                      <p className="text-sm text-[#17110E]">{m.customer_name}</p>
                      <p className="text-[11px] text-[#8C7052]">{m.email}</p>
                    </td>
                    <td className="py-3.5 px-4 max-w-md">
                      <p className="text-[#17110E] truncate">{m.subject}</p>
                      <p className="text-[11px] text-[#8C7052] truncate font-normal">
                        {m.message}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge label={m.is_read ? "Read" : "Unread"} />
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-[#8C7052] font-normal">
                      {formatDateTimeDisplay(m.created_at)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => openMessage(m)}
                          className="p-2 rounded-lg bg-white border border-[#D8C5A8] hover:border-[#C5A477] cursor-pointer"
                          title="Read message"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => toggleRead(m)}
                          className="p-2 rounded-lg bg-white border border-[#D8C5A8] hover:border-[#C5A477] cursor-pointer"
                          title={m.is_read ? "Mark as unread" : "Mark as read"}
                        >
                          {m.is_read ? (
                            <Mail className="w-3.5 h-3.5 text-[#8C7052]" />
                          ) : (
                            <MailOpen className="w-3.5 h-3.5 text-emerald-700" />
                          )}
                        </button>
                        <button
                          onClick={() => setDeleteTarget(m)}
                          className="p-2 rounded-lg bg-white border border-[#D8C5A8] text-red-700 hover:bg-red-50 cursor-pointer"
                          title="Delete message"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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

      {/* Read Message Modal */}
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
                  Customer Message
                </p>
                <h2 className="font-serif-display text-xl mt-0.5">
                  {selected.subject}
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
              <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-xl bg-white border border-[#D8C5A8]">
                <div>
                  <p className="font-semibold text-sm text-[#17110E]">
                    {selected.customer_name}
                  </p>
                  <p className="text-[#8C7052]">
                    {selected.email}
                    {selected.phone ? ` • ${selected.phone}` : ""}
                  </p>
                </div>
                <span className="text-[#8C7052]">
                  {formatDateTimeDisplay(selected.created_at)}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-white border border-[#D8C5A8] text-sm text-[#17110E] leading-relaxed whitespace-pre-wrap">
                {selected.message}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => toggleRead(selected)}
                  className="px-4 py-2 rounded-xl border border-[#D8C5A8] bg-white text-xs cursor-pointer"
                >
                  {selected.is_read ? "Mark as Unread" : "Mark as Read"}
                </button>
                <a
                  href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(
                    selected.subject
                  )}`}
                  className="px-5 py-2 rounded-xl bg-[#17110E] text-[#F4EBDD] text-xs font-medium uppercase tracking-wider"
                >
                  Reply via Email
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Customer Message"
        message={`Permanently delete the message "${deleteTarget?.subject}" from ${deleteTarget?.customer_name}?`}
        confirmLabel="Delete Message"
        destructive
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
