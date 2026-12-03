import { useState } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import api from "../../services/api";

const CATEGORIES = [
  "Internship",
  "Course Completion",
  "Technical Achievement",
  "Coding Achievement",
  "Hackathon",
  "Online Learning",
];

export default function AdminCertificationsTab({ items, refresh, notify }) {
  const [form, setForm] = useState({
    title: "",
    issuer: "",
    category: CATEGORIES[0],
    issue_date: "",
    credential_id: "",
    credential_url: "",
    description: "",
  });
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("title", form.title.trim());
      fd.append("issuer", form.issuer.trim());
      fd.append("category", form.category);
      if (form.issue_date.trim()) fd.append("issue_date", form.issue_date.trim());
      if (form.credential_id.trim()) fd.append("credential_id", form.credential_id.trim());
      if (form.credential_url.trim()) fd.append("credential_url", form.credential_url.trim());
      if (form.description.trim()) fd.append("description", form.description.trim());
      if (file) fd.append("file", file);

      await api.post("/api/certifications/with-file", fd);
      setForm({
        title: "",
        issuer: "",
        category: CATEGORIES[0],
        issue_date: "",
        credential_id: "",
        credential_url: "",
        description: "",
      });
      setFile(null);
      notify("success", "Certification / achievement added.");
      await refresh();
    } catch (err) {
      notify("error", err.response?.data?.detail || "Failed to upload certification.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleFileReplace = async (certId, newFile) => {
    if (!newFile) return;
    const fd = new FormData();
    fd.append("file", newFile);
    try {
      await api.post(`/api/certifications/${certId}/upload-file`, fd);
      notify("success", "Certificate file uploaded.");
      await refresh();
    } catch (err) {
      notify("error", err.response?.data?.detail || "Failed to upload file.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this certification?")) return;
    try {
      await api.delete(`/api/certifications/${id}`);
      notify("success", "Certification deleted.");
      await refresh();
    } catch (err) {
      notify("error", err.response?.data?.detail || "Failed to delete certification.");
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 space-y-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          Add Certification / Achievement (Image or PDF Upload)
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            required
            placeholder="Title *"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            required
            placeholder="Issuer / Platform *"
            value={form.issuer}
            onChange={(e) => setForm({ ...form, issuer: e.target.value })}
            className="input-field"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="input-field"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Issue Date (e.g. Oct 2026)"
            value={form.issue_date}
            onChange={(e) => setForm({ ...form, issue_date: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Credential ID"
            value={form.credential_id}
            onChange={(e) => setForm({ ...form, credential_id: e.target.value })}
            className="input-field"
          />
          <input
            type="url"
            placeholder="Verification URL"
            value={form.credential_url}
            onChange={(e) => setForm({ ...form, credential_url: e.target.value })}
            className="input-field"
          />
        </div>

        <textarea
          rows={2}
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="input-field"
        />

        <div>
          <label className="block text-xs font-semibold mb-1">
            Certificate File (JPG, PNG, WEBP, or PDF)
          </label>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf,.pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="block w-full text-xs text-slate-500 file:mr-3 file:rounded-xl file:border-0 file:bg-indigo-600 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-indigo-500"
          />
        </div>

        <button type="submit" disabled={submitting} className="btn-primary">
          <Plus className="h-4 w-4" />
          {submitting ? "Uploading..." : "Add Certification"}
        </button>
      </form>

      <div className="space-y-3">
        {items.map((cert) => (
          <div key={cert.id} className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white">{cert.title}</h4>
              <p className="text-xs text-slate-500">
                {cert.issuer} • {cert.category} {cert.file_type ? `• File: ${cert.file_type.toUpperCase()}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label className="btn-secondary cursor-pointer text-xs py-1.5 px-3">
                <Upload className="h-3.5 w-3.5" /> Upload File
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf,.pdf"
                  onChange={(e) => handleFileReplace(cert.id, e.target.files?.[0])}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={() => handleDelete(cert.id)}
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
