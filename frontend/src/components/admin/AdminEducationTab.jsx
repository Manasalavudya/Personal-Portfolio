import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import api from "../../services/api";

const EMPTY_EDU = {
  institution_name: "",
  degree: "",
  branch: "",
  start_year: "",
  end_year: "",
  cgpa: "",
  description: "",
  relevant_coursework: "",
  certifications_note: "",
  display_order: 0,
};

export default function AdminEducationTab({ items, refresh, notify }) {
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_EDU);

  const startEdit = (edu) => {
    setEditingId(edu.id);
    setForm({
      institution_name: edu.institution_name || "",
      degree: edu.degree || "",
      branch: edu.branch || "",
      start_year: edu.start_year || "",
      end_year: edu.end_year || "",
      cgpa: edu.cgpa || "",
      description: edu.description || "",
      relevant_coursework: (edu.relevant_coursework || []).join(", "),
      certifications_note: edu.certifications_note || "",
      display_order: edu.display_order || 0,
    });
  };

  const reset = () => {
    setEditingId(null);
    setForm(EMPTY_EDU);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      branch: form.branch.trim() || null,
      cgpa: form.cgpa.trim() || null,
      description: form.description.trim() || null,
      certifications_note: form.certifications_note.trim() || null,
      relevant_coursework: form.relevant_coursework
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      display_order: Number(form.display_order) || 0,
    };

    try {
      if (editingId) {
        await api.put(`/api/education/${editingId}`, payload);
        notify("success", "Education record updated.");
      } else {
        await api.post("/api/education", payload);
        notify("success", "Education record added.");
      }
      reset();
      await refresh();
    } catch (err) {
      notify("error", err.response?.data?.detail || "Failed to save education.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this education entry?")) return;
    try {
      await api.delete(`/api/education/${id}`);
      notify("success", "Education deleted.");
      await refresh();
    } catch (err) {
      notify("error", err.response?.data?.detail || "Failed to delete education.");
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {editingId ? "Edit Education" : "Add Education"}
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
            placeholder="College / University Name *"
            value={form.institution_name}
            onChange={(e) => setForm({ ...form, institution_name: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            required
            placeholder="Degree (e.g. B.Tech) *"
            value={form.degree}
            onChange={(e) => setForm({ ...form, degree: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Branch / Specialization"
            value={form.branch}
            onChange={(e) => setForm({ ...form, branch: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="CGPA / Percentage"
            value={form.cgpa}
            onChange={(e) => setForm({ ...form, cgpa: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            required
            placeholder="Start Year (e.g. 2022) *"
            value={form.start_year}
            onChange={(e) => setForm({ ...form, start_year: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            required
            placeholder="End Year (e.g. 2026) *"
            value={form.end_year}
            onChange={(e) => setForm({ ...form, end_year: e.target.value })}
            className="input-field"
          />
        </div>

        <input
          type="text"
          placeholder="Relevant Coursework (comma-separated)"
          value={form.relevant_coursework}
          onChange={(e) => setForm({ ...form, relevant_coursework: e.target.value })}
          className="input-field"
        />

        <textarea
          rows={2}
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="input-field"
        />

        <input
          type="text"
          placeholder="Certifications / Honors Note"
          value={form.certifications_note}
          onChange={(e) => setForm({ ...form, certifications_note: e.target.value })}
          className="input-field"
        />

        <button type="submit" className="btn-primary">
          <Plus className="h-4 w-4" /> {editingId ? "Update Education" : "Add Education"}
        </button>
      </form>

      <div className="space-y-3">
        {items.map((edu) => (
          <div key={edu.id} className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white">
                {edu.degree} {edu.branch ? `— ${edu.branch}` : ""}
              </h4>
              <p className="text-xs text-slate-500">
                {edu.institution_name} ({edu.start_year}–{edu.end_year}) {edu.cgpa ? `• ${edu.cgpa}` : ""}
              </p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => startEdit(edu)} className="btn-secondary text-xs py-1.5 px-3">
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(edu.id)}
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
