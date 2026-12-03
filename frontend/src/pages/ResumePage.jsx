import { useEffect, useState } from "react";
import { Download, ExternalLink, FileCheck2, Mail, MapPin, Phone } from "lucide-react";
import api, { resolveAssetUrl } from "../services/api";
import SectionHeader from "../components/common/SectionHeader";
import { ErrorBanner, LoadingSpinner } from "../components/common/LoadingSpinner";

export default function ResumePage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/api/resume/summary")
      .then((res) => setSummary(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load resume data."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Building resume view..." />;
  if (error) return <div className="mx-auto max-w-5xl p-6"><ErrorBanner message={error} /></div>;
  if (!summary) return null;

  const { profile, skills, education, projects, experiences, certifications } = summary;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <SectionHeader
          eyebrow="Curriculum Vitae"
          title="Resume & Qualifications"
          subtitle="Structured overview synced with the backend database. Download the official PDF below."
        />
        <div className="flex flex-wrap gap-3 self-start">
          <a
            href={resolveAssetUrl("/api/resume")}
            download
            className="btn-primary"
          >
            <Download className="h-4 w-4" /> Download Resume (PDF)
          </a>
          {summary.has_pdf && (
            <a
              href={resolveAssetUrl("/api/resume?inline=1")}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
            >
              <ExternalLink className="h-4 w-4" /> Preview PDF
            </a>
          )}
        </div>
      </div>

      {summary.resume_filename && (
        <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          <FileCheck2 className="h-4 w-4" />
          Active PDF file: <span className="font-mono">{summary.resume_filename}</span>
        </div>
      )}

      {/* Printable Resume Sheet */}
      <div className="glass-card rounded-3xl p-6 sm:p-10 space-y-8">
        {/* Header */}
        <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {profile.full_name}
          </h2>
          <p className="mt-1 text-base font-semibold text-indigo-600 dark:text-indigo-400">
            {profile.headline}
          </p>
          <div className="mt-3 flex flex-wrap gap-4 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {profile.email && (
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-4 w-4" /> {profile.email}
              </span>
            )}
            {profile.phone && (
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-4 w-4" /> {profile.phone}
              </span>
            )}
            {profile.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4" /> {profile.location}
              </span>
            )}
          </div>
        </div>

        {/* Summary */}
        <section className="space-y-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Professional Summary
          </h3>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {profile.about_intro}
          </p>
        </section>

        {/* Technical Skills */}
        <section className="space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Technical Skills
          </h3>
          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <span
                key={skill.id}
                className="rounded-lg bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-medium text-slate-800 dark:text-slate-200"
              >
                {skill.name}
                {skill.proficiency !== null && skill.proficiency !== undefined
                  ? ` (${skill.proficiency}%)`
                  : ""}
              </span>
            ))}
          </div>
        </section>

        {/* Experience */}
        <section className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Experience &amp; Internships
          </h3>
          <div className="space-y-4">
            {experiences.map((exp) => (
              <div key={exp.id} className="border-l-2 border-indigo-500/30 pl-4">
                <div className="flex flex-wrap justify-between gap-2">
                  <p className="font-bold text-slate-900 dark:text-white">
                    {exp.role} — <span className="text-indigo-600 dark:text-indigo-400">{exp.company_name}</span>
                  </p>
                  <span className="text-xs text-slate-500">
                    {exp.start_date} – {exp.is_current ? "Present" : exp.end_date}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{exp.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Projects */}
        <section className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Projects
          </h3>
          <div className="space-y-3">
            {projects.map((proj) => (
              <div key={proj.id}>
                <p className="font-bold text-slate-900 dark:text-white">{proj.title}</p>
                <p className="text-sm text-slate-600 dark:text-slate-300">{proj.short_description}</p>
                <p className="mt-1 text-xs font-mono text-slate-500">
                  Stack: {(proj.technologies || []).join(", ")}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Education */}
        <section className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Education
          </h3>
          <div className="space-y-3">
            {education.map((edu) => (
              <div key={edu.id} className="flex flex-wrap justify-between gap-2">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">
                    {edu.degree} {edu.branch ? `(${edu.branch})` : ""}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {edu.institution_name} {edu.cgpa ? `• CGPA: ${edu.cgpa}` : ""}
                  </p>
                </div>
                <span className="text-xs text-slate-500">
                  {edu.start_year} – {edu.end_year}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Certifications & Achievements */}
        <section className="space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Certifications &amp; Achievements
          </h3>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
            {certifications.map((cert) => (
              <li key={cert.id}>
                <span className="font-semibold">{cert.title}</span> — {cert.issuer}
                {cert.issue_date ? ` (${cert.issue_date})` : ""}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
