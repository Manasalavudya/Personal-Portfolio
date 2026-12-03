import { useState } from "react";
import { CheckCircle2, Github, Linkedin, Mail, MapPin, Send } from "lucide-react";
import api from "../services/api";
import SectionHeader from "../components/common/SectionHeader";

const INITIAL_FORM = {
  full_name: "",
  email: "",
  subject: "",
  message: "",
  website: "", // Honeypot
};

export default function ContactPage({ profile }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const githubLink = profile?.social_links?.find((s) =>
    s.platform.toLowerCase().includes("github")
  );
  const linkedinLink = profile?.social_links?.find((s) =>
    s.platform.toLowerCase().includes("linkedin")
  );

  const validateClient = () => {
    if (form.full_name.trim().length < 2) {
      return "Please enter your full name (at least 2 characters).";
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(form.email.trim())) {
      return "Please enter a valid email address.";
    }
    if (form.subject.trim().length < 3) {
      return "Please enter a subject (at least 3 characters).";
    }
    if (form.message.trim().length < 10) {
      return "Please write a message of at least 10 characters.";
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", text: "" });

    const validationError = validateClient();
    if (validationError) {
      setFeedback({ type: "error", text: validationError });
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post("/api/contact", {
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
        website: form.website,
      });
      setFeedback({
        type: "success",
        text: res.data.message || "Message sent and saved successfully!",
      });
      setForm(INITIAL_FORM);
    } catch (err) {
      const detail =
        err.response?.data?.detail ||
        "Failed to send your message. Please verify your inputs and try again.";
      setFeedback({
        type: "error",
        text: typeof detail === "string" ? detail : "Validation error. Check all fields.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeader
        eyebrow="Get In Touch"
        title="Contact Me"
        subtitle="Have an internship, software engineering role, or project collaboration in mind? Send a message directly."
      />

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Contact Details */}
        <div className="lg:col-span-5 space-y-5">
          <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Direct Contact Information
            </h2>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shrink-0">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Email</p>
                  <a
                    href={`mailto:${profile?.email || "your.email@example.com"}`}
                    className="font-medium text-slate-900 dark:text-white hover:text-indigo-500"
                  >
                    {profile?.email || "your.email@example.com"}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Location</p>
                  <p className="font-medium text-slate-900 dark:text-white">
                    {profile?.location || "[Your City, Country]"}
                  </p>
                </div>
              </div>

              {linkedinLink && (
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 shrink-0">
                    <Linkedin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">LinkedIn</p>
                    <a
                      href={linkedinLink.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-slate-900 dark:text-white hover:text-indigo-500 break-all"
                    >
                      {linkedinLink.url}
                    </a>
                  </div>
                </div>
              )}

              {githubLink && (
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-500/10 text-slate-700 dark:text-slate-300 shrink-0">
                    <Github className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">GitHub</p>
                    <a
                      href={githubLink.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-slate-900 dark:text-white hover:text-indigo-500 break-all"
                    >
                      {githubLink.url}
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="glass-card rounded-3xl p-6 sm:p-8 space-y-5" noValidate>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Send a Message
            </h2>

            {feedback.text && (
              <div
                className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
                  feedback.type === "success"
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    : "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                }`}
              >
                {feedback.type === "success" && <CheckCircle2 className="h-5 w-5 shrink-0" />}
                <span>{feedback.text}</span>
              </div>
            )}

            {/* Honeypot anti-spam field */}
            <input
              type="text"
              name="website"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  placeholder="Jane Doe"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="jane@company.com"
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Subject *
              </label>
              <input
                type="text"
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Software Engineering Internship Opportunity"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Message *
              </label>
              <textarea
                rows={5}
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Write your message here..."
                className="input-field resize-y"
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
              <Send className="h-4 w-4" />
              {submitting ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
