import { Check, MailOpen, Trash2 } from "lucide-react";
import api from "../../services/api";

export default function AdminMessagesTab({ messages, refresh, notify }) {
  const toggleRead = async (msg) => {
    try {
      await api.patch(`/api/contact/messages/${msg.id}/read`, null, {
        params: { is_read: !msg.is_read },
      });
      await refresh();
    } catch (err) {
      notify("error", err.response?.data?.detail || "Failed to update message status.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this contact message?")) return;
    try {
      await api.delete(`/api/contact/messages/${id}`);
      notify("success", "Message deleted.");
      await refresh();
    } catch (err) {
      notify("error", err.response?.data?.detail || "Failed to delete message.");
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
        Contact Form Messages ({messages.length})
      </h3>

      {messages.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center text-sm text-slate-500">
          No contact messages received yet.
        </div>
      ) : (
        messages.map((msg) => (
          <div
            key={msg.id}
            className={`glass-card rounded-2xl p-5 space-y-2 border-l-4 ${
              msg.is_read ? "border-l-slate-300 dark:border-l-slate-700" : "border-l-indigo-600"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">{msg.full_name}</span>
                  {!msg.is_read && (
                    <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                      New
                    </span>
                  )}
                </div>
                <p className="text-xs text-indigo-600 dark:text-indigo-400">{msg.email}</p>
              </div>
              <span className="text-xs text-slate-400">
                {new Date(msg.created_at).toLocaleString()}
              </span>
            </div>

            <p className="font-semibold text-sm text-slate-800 dark:text-slate-200">
              {msg.subject}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line">
              {msg.message}
            </p>

            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => toggleRead(msg)}
                className="btn-secondary text-xs py-1.5 px-3"
              >
                {msg.is_read ? <MailOpen className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
                {msg.is_read ? "Mark Unread" : "Mark Read"}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(msg.id)}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
