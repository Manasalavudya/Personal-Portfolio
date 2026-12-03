import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import api from "../../services/api";

const EMPTY_EXP = {
  company_name: "",
  role: "",
  employment_type: "Internship",
  start_date: "",
  end_date: "",
  is_current: false,
  location: "",
  description: "",
  skills_learned: "",
  certificate_url: "",
};

export default function AdminExperienceTab({ items, refresh, notify }) {
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_EXP);

  const startEdit = (exp) => {
    setEditingId(exp.id);
    setForm({
      company_name: exp.company_name || "",
      role: exp.role || "",
      employment_type: exp.employment_type || "Internship",
      start_date: exp.start_date || "",
      end_date: exp.end_date || "",
      is_current: Boolean(exp.is_current),
      location: exp.location || "",
      description: exp.description || "",
      skills_learned: (exp.skills_learned || []).join(", "),
      certificate_url: exp.certificate_url || "",
    });
  };

  const reset = () => {
    setEditingId(null);
    setForm(EMPTY_EXP);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      end_date: form.is_current ? null : form.end_date.trim() || null,
      location: form.location.trim() || null,
      certificate_url: form.certificate_url.trim() || null,
      skills_learned: form.skills_learned
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };

    try {
      if (editingId) {
        await api.put(`/api/experiences/${editingId}`, payload);
        notify("success", "Experience updated.");
      } else {
        await api.post("/api/experiences", payload);
        notify("success", "Experience added.");
      }
      reset();
      await refresh();
    } catch (err) {
      notify("error", err.response?.data?.detail || "Failed to save experience.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this experience?")) return;
    try {
      await api.delete(`/api/experiences/${id}`);
      notify("success", "Experience deleted.");
      await refresh();
    } catch (err) {
      notify("error", err.response?.data?.detail || "Failed to delete experience.");
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {editingId ? "Edit Experience / Internship" : "Add Experience / Internship"}
          </h3>
          {editingId && (
            <button type="button" onClick={reset} className="text-xs text-slate-500 hover:underline">
              Cancel
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            required
            placeholder="Company Name *"
            value={form.company_name}
            onChange={(e) => setForm({ ...form, company_name: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            required
            placeholder="Role (e.g. Python & AI/ML Intern) *"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            required
            placeholder="Start Date (e.g. May 2025) *"
            value={form.start_date}
            onChange={(e) => setForm({ ...form, start_date: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            disabled={form.is_current}
            placeholder="End Date (e.g. Aug 2025)"
            value={form.end_date}
            onChange={(e) => setForm({ ...form, end_date: e.target.value })}
            className="input-field disabled:opacity-50"
          />
          <input
            type="text"
            placeholder="Employment Type (Internship, Full-time)"
            value={form.employment_type}
            onChange={(e) => setForm({ ...form, employment_type: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Location (e.g. Remote / Hyderabad)"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="input-field"
          />
        </div>

        <label className="inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.is_current}
            onChange={(e) => setForm({ ...form, is_current: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600"
          />
          Currently working here
        </label>

        <input
          type="text"
          placeholder="Skills Learned (comma-separated)"
          value={form.skills_learned}
          onChange={(e) => setForm({ ...form, skills_learned: e.target.value })}
          className="input-field"
        />

        <input
          type="text"
          placeholder="Certificate or Offer Letter Link (URL)"
          value={form.certificate_url}
          onChange={(e) => setForm({ ...form, certificate_url: e.target.value })}
          className="input-field"
        />

        <textarea
          rows={3}
          required
          placeholder="Role responsibilities and accomplishments *"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="input-field"
        />

        <button type="submit" className="btn-primary">
          <Plus className="h-4 w-4" /> {editingId ? "Update Experience" : "Add Experience"}
        </button>
      </form>

      <div className="space-y-3">
        {items.map((exp) => (
          <div key={exp.id} className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white">
                {exp.role} — {exp.company_name}
              </h4>
              <p className="text-xs text-slate-500">
                {exp.start_date} – {exp.is_current ? "Present" : exp.end_date}
              </p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => startEdit(exp)} className="btn-secondary text-xs py-1.5 px-3">
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(exp.id)}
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
