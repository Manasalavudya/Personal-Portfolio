import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import api from "../../services/api";

const EMPTY_LINK = {
  platform: "",
  label: "",
  url: "",
  display_order: 0,
  is_visible: true,
};

export default function AdminSocialTab({ links, refresh, notify }) {
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_LINK);

  const startEdit = (item) => {
    setEditingId(item.id);
    setForm({
      platform: item.platform,
      label: item.label,
      url: item.url,
      display_order: item.display_order || 0,
      is_visible: item.is_visible,
    });
  };

  const reset = () => {
    setEditingId(null);
    setForm(EMPTY_LINK);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      display_order: Number(form.display_order) || 0,
    };
    try {
      if (editingId) {
        await api.put(`/api/social-links/${editingId}`, payload);
        notify("success", "Social link updated.");
      } else {
        await api.post("/api/social-links", payload);
        notify("success", "Social link added.");
      }
      reset();
      await refresh();
    } catch (err) {
      notify("error", err.response?.data?.detail || "Failed to save social link.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this social link?")) return;
    try {
      await api.delete(`/api/social-links/${id}`);
      notify("success", "Social link deleted.");
      await refresh();
    } catch (err) {
      notify("error", err.response?.data?.detail || "Failed to delete social link.");
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {editingId ? "Edit Social Link" : "Add Social Link"}
          </h3>
          {editingId && (
            <button type="button" onClick={reset} className="text-xs text-slate-500 hover:underline">
              Cancel
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <input
            type="text"
            required
            placeholder="Platform (e.g. GitHub, LinkedIn)"
            value={form.platform}
            onChange={(e) => setForm({ ...form, platform: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            required
            placeholder="Label (e.g. GitHub Profile)"
            value={form.label}
            onChange={(e) => setForm({ ...form, label: e.target.value })}
            className="input-field"
          />
          <input
            type="url"
            required
            placeholder="https://..."
            value={form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })}
            className="input-field"
          />
        </div>

        <label className="inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.is_visible}
            onChange={(e) => setForm({ ...form, is_visible: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600"
          />
          Visible on public portfolio
        </label>

        <div>
          <button type="submit" className="btn-primary">
            <Plus className="h-4 w-4" /> {editingId ? "Update Link" : "Add Link"}
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {links.map((link) => (
          <div key={link.id} className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white">
                {link.platform} — {link.label}
              </h4>
              <p className="text-xs text-indigo-600 dark:text-indigo-400 break-all">{link.url}</p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => startEdit(link)} className="btn-secondary text-xs py-1.5 px-3">
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(link.id)}
                className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
