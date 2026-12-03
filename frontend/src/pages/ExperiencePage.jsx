import { useEffect, useState } from "react";
import { Briefcase, Calendar, ExternalLink, MapPin } from "lucide-react";
import api, { resolveAssetUrl } from "../services/api";
import SectionHeader from "../components/common/SectionHeader";
import { ErrorBanner, LoadingSpinner } from "../components/common/LoadingSpinner";

export default function ExperiencePage() {
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/api/experiences")
      .then((res) => setExperiences(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load experiences."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeader
        eyebrow="Career"
        title="Experience & Internships"
        subtitle="Hands-on engineering roles, internship contributions, and technologies applied in production."
      />

      <ErrorBanner message={error} />

      {loading ? (
        <LoadingSpinner label="Loading experience timeline..." />
      ) : experiences.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center text-slate-500 dark:text-slate-400">
          No experience entries added yet. Add internships in the Admin Dashboard.
        </div>
      ) : (
        <div className="relative border-l-2 border-indigo-500/30 pl-8 space-y-10 ml-3">
          {experiences.map((exp) => (
            <article key={exp.id} className="relative glass-card rounded-3xl p-6 sm:p-8">
              <span className="absolute -left-[43px] top-7 flex h-6 w-6 items-center justify-center rounded-full bg-violet-600 text-white shadow ring-4 ring-white dark:ring-slate-950">
                <Briefcase className="h-3.5 w-3.5" />
              </span>

              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="inline-block rounded-full bg-violet-500/10 px-2.5 py-0.5 text-xs font-semibold text-violet-600 dark:text-violet-300 mb-1.5">
                    {exp.employment_type}
                  </span>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    {exp.role}
                  </h2>
                  <p className="text-base font-semibold text-indigo-600 dark:text-indigo-400">
                    {exp.company_name}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 font-medium text-slate-700 dark:text-slate-200">
                    <Calendar className="h-3.5 w-3.5" />
                    {exp.start_date} – {exp.is_current ? "Present" : exp.end_date || "Present"}
                  </span>
                  {exp.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {exp.location}
                    </span>
                  )}
                </div>
              </div>

              <p className="mt-4 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {exp.description}
              </p>

              {(exp.skills_learned || []).length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {exp.skills_learned.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-mono font-medium text-slate-700 dark:text-slate-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}

              {exp.certificate_url && (
                <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <a
                    href={resolveAssetUrl(exp.certificate_url)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    <ExternalLink className="h-4 w-4" /> View Certificate / Offer Letter
                  </a>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
