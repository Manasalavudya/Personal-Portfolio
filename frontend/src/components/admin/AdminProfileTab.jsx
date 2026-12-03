import { useState } from "react";
import { FileUp, Save, Upload } from "lucide-react";
import api, { resolveAssetUrl } from "../../services/api";

export default function AdminProfileTab({ profile, onProfileUpdated, notify }) {
  const [form, setForm] = useState({
    full_name: profile?.full_name || "",
    headline: profile?.headline || "",
    typing_roles: (profile?.typing_roles || []).join(", "),
    short_intro: profile?.short_intro || "",
    about_intro: profile?.about_intro || "",
    career_objectives: profile?.career_objectives || "",
    technical_interests: profile?.technical_interests || "",
    professional_goals: profile?.professional_goals || "",
    email: profile?.email || "",
    phone: profile?.phone || "",
    location: profile?.location || "",
  });
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        typing_roles: form.typing_roles
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const res = await api.put("/api/profile", payload);
      onProfileUpdated(res.data);
      notify("success", "Personal information updated.");
    } catch (err) {
      notify("error", err.response?.data?.detail || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    setUploadingPhoto(true);
    try {
      const res = await api.post("/api/profile/upload-image", fd);
      onProfileUpdated(res.data);
      notify("success", "Profile picture uploaded.");
    } catch (err) {
      notify("error", err.response?.data?.detail || "Failed to upload photo.");
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    setUploadingResume(true);
    try {
      const res = await api.post("/api/resume/upload", fd);
      onProfileUpdated(res.data);
      notify("success", "Resume PDF replaced successfully.");
    } catch (err) {
      notify("error", err.response?.data?.detail || "Failed to upload resume PDF.");
    } finally {
      setUploadingResume(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-6">
      {/* Photo + Resume Upload Cards */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="glass-card rounded-2xl p-6 flex items-center gap-5">
          <img
            src={resolveAssetUrl(profile?.profile_image_url)}
            alt="Profile preview"
            className="h-20 w-20 rounded-2xl object-cover border border-slate-200 dark:border-slate-700"
          />
          <div className="space-y-2">
            <h3 className="font-bold text-slate-900 dark:text-white">Profile Picture</h3>
            <p className="text-xs text-slate-500">JPG, PNG, or WEBP (max 5 MB).</p>
            <label className="btn-secondary cursor-pointer text-xs py-1.5 px-3">
              <Upload className="h-3.5 w-3.5" />
              {uploadingPhoto ? "Uploading..." : "Change Photo"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6 flex items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h3 className="font-bold text-slate-900 dark:text-white">Resume PDF</h3>
            <p className="text-xs text-slate-500 font-mono">
              Current: {profile?.resume_filename || "None uploaded"}
            </p>
            <label className="btn-primary cursor-pointer text-xs py-1.5 px-3">
              <FileUp className="h-3.5 w-3.5" />
              {uploadingResume ? "Uploading..." : "Upload / Replace PDF"}
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleResumeUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Profile Text Form */}
      <form onSubmit={handleSave} className="glass-card rounded-2xl p-6 space-y-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          Personal Information &amp; About Bio
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold mb-1">Full Name</label>
            <input
              type="text"
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Headline / Role</label>
            <input
              type="text"
              required
              value={form.headline}
              onChange={(e) => setForm({ ...form, headline: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Contact Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Location</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Phone</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              Typing Roles (comma-separated)
            </label>
            <input
              type="text"
              value={form.typing_roles}
              onChange={(e) => setForm({ ...form, typing_roles: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Hero Short Introduction</label>
          <textarea
            rows={2}
            required
            value={form.short_intro}
            onChange={(e) => setForm({ ...form, short_intro: e.target.value })}
            className="input-field"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">About Me Introduction</label>
          <textarea
            rows={3}
            required
            value={form.about_intro}
            onChange={(e) => setForm({ ...form, about_intro: e.target.value })}
            className="input-field"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Career Objectives</label>
            <textarea
              rows={3}
              value={form.career_objectives}
              onChange={(e) => setForm({ ...form, career_objectives: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Technical Interests</label>
            <textarea
              rows={3}
              value={form.technical_interests}
              onChange={(e) => setForm({ ...form, technical_interests: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Professional Goals</label>
            <textarea
              rows={3}
              value={form.professional_goals}
              onChange={(e) => setForm({ ...form, professional_goals: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary">
          <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Profile Changes"}
        </button>
      </form>
    </div>
  );
}
