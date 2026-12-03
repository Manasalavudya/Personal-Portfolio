import { useState } from "react";
import { Pencil, Plus, Trash2, Upload } from "lucide-react";
import api from "../../services/api";

const EMPTY_PROJECT = {
  title: "",
  category: "Full Stack & AI",
  short_description: "",
  detailed_description: "",
  technologies: "",
  highlights: "",
  github_url: "",
  live_demo_url: "",
  is_featured: false,
  display_order: 0,
};

export default function AdminProjectsTab({ projects, refresh, notify }) {
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [saving, setSaving] = useState(false);

  const startEdit = (proj) => {
    setEditingId(proj.id);
    setForm({
      title: proj.title || "",
      category: proj.category || "",
      short_description: proj.short_description || "",
      detailed_description: proj.detailed_description || "",
      technologies: (proj.technologies || []).join(", "),
      highlights: (proj.highlights || []).join("\n"),
      github_url: proj.github_url || "",
      live_demo_url: proj.live_demo_url || "",
      is_featured: Boolean(proj.is_featured),
      display_order: proj.display_order || 0,
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_PROJECT);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title: form.title.trim(),
      category: form.category.trim(),
      short_description: form.short_description.trim(),
      detailed_description: form.detailed_description.trim() || null,
      technologies: form.technologies
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      highlights: form.highlights
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      github_url: form.github_url.trim() || null,
      live_demo_url: form.live_demo_url.trim() || null,
      is_featured: form.is_featured,
      display_order: Number(form.display_order) || 0,
    };

    try {
      if (editingId) {
        await api.put(`/api/projects/${editingId}`, payload);
        notify("success", "Project updated.");
      } else {
        await api.post("/api/projects", payload);
        notify("success", "Project created.");
      }
      resetForm();
      await refresh();
    } catch (err) {
      notify("error", err.response?.data?.detail || "Failed to save project.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this project?")) return;
    try {
      await api.delete(`/api/projects/${id}`);
      notify("success", "Project deleted.");
      await refresh();
    } catch (err) {
      notify("error", err.response?.data?.detail || "Failed to delete project.");
    }
  };

  const handleImageUpload = async (projectId, file) => {
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    try {
      await api.post(`/api/projects/${projectId}/upload-image`, fd);
      notify("success", "Project image updated.");
      await refresh();
    } catch (err) {
      notify("error", err.response?.data?.detail || "Failed to upload project image.");
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {editingId ? "Edit Project" : "Add New Project"}
          </h3>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-xs font-semibold text-slate-500 hover:underline">
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold mb-1">Project Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Category *</label>
            <input
              type="text"
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              placeholder="e.g. Full Stack & AI, AI / Machine Learning"
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Technologies (comma-separated)</label>
            <input
              type="text"
              value={form.technologies}
              onChange={(e) => setForm({ ...form, technologies: e.target.value })}
              placeholder="Python, FastAPI, React.js, MySQL"
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Display Order</label>
              <input
                type="number"
                value={form.display_order}
                onChange={(e) => setForm({ ...form, display_order: e.target.value })}
                className="input-field"
              />
            </div>
            <label className="flex items-center gap-2 pt-5 text-sm font-medium">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600"
              />
              Featured Project
            </label>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">GitHub URL</label>
            <input
              type="url"
              value={form.github_url}
              onChange={(e) => setForm({ ...form, github_url: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Live Demo URL</label>
            <input
              type="url"
              value={form.live_demo_url}
              onChange={(e) => setForm({ ...form, live_demo_url: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Short Description *</label>
          <textarea
            rows={2}
            required
            value={form.short_description}
            onChange={(e) => setForm({ ...form, short_description: e.target.value })}
            className="input-field"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold mb-1">Detailed Description</label>
            <textarea
              rows={3}
              value={form.detailed_description}
              onChange={(e) => setForm({ ...form, detailed_description: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Highlights (one per line)</label>
            <textarea
              rows={3}
              value={form.highlights}
              onChange={(e) => setForm({ ...form, highlights: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary">
          <Plus className="h-4 w-4" />
          {saving ? "Saving..." : editingId ? "Update Project" : "Add Project"}
        </button>
      </form>

      <div className="space-y-3">
        {projects.map((proj) => (
          <div key={proj.id} className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-slate-900 dark:text-white">{proj.title}</h4>
                <span className="rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                  {proj.category}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                {proj.short_description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="btn-secondary cursor-pointer text-xs py-1.5 px-3">
                <Upload className="h-3.5 w-3.5" /> Image
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleImageUpload(proj.id, e.target.files?.[0])}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={() => startEdit(proj)}
                className="btn-secondary text-xs py-1.5 px-3"
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(proj.id)}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-300 hover:bg-rose-500/20"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
