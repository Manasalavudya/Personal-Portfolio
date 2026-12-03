import { useEffect, useMemo, useState } from "react";
import { Award, ExternalLink, FileText } from "lucide-react";
import api, { resolveAssetUrl } from "../services/api";
import SectionHeader from "../components/common/SectionHeader";
import { ErrorBanner, LoadingSpinner } from "../components/common/LoadingSpinner";

const CERT_CATEGORIES = [
  "All",
  "Internship",
  "Course Completion",
  "Technical Achievement",
  "Coding Achievement",
  "Hackathon",
  "Online Learning",
];

export default function CertificationsPage() {
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    api
      .get("/api/certifications")
      .then((res) => setCerts(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load certifications."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    if (activeCategory === "All") return certs;
    return certs.filter((c) => c.category === activeCategory);
  }, [certs, activeCategory]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <SectionHeader
        eyebrow="Recognition"
        title="Certifications & Achievements"
        subtitle="Internship certificates, technical course completions, hackathons, and coding milestones."
      />

      <ErrorBanner message={error} />

      <div className="flex flex-wrap gap-2">
        {CERT_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition ${
              activeCategory === cat
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                : "border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-indigo-400"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner label="Loading certifications..." />
      ) : filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center text-slate-500 dark:text-slate-400">
          No certifications found in this category.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((cert) => (
            <article key={cert.id} className="glass-card rounded-2xl overflow-hidden flex flex-col">
              {cert.file_url && cert.file_type === "image" && (
                <a
                  href={resolveAssetUrl(cert.file_url)}
                  target="_blank"
                  rel="noreferrer"
                  className="block h-44 overflow-hidden bg-slate-100 dark:bg-slate-800"
                >
                  <img
                    src={resolveAssetUrl(cert.file_url)}
                    alt={cert.title}
                    className="h-full w-full object-cover hover:scale-105 transition duration-300"
                  />
                </a>
              )}

              <div className="p-6 flex flex-1 flex-col space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                    {cert.category}
                  </span>
                  {cert.issue_date && (
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {cert.issue_date}
                    </span>
                  )}
                </div>

                <div className="flex items-start gap-2.5">
                  <Award className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {cert.title}
                    </h3>
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                      {cert.issuer}
                    </p>
                  </div>
                </div>

                {cert.description && (
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {cert.description}
                  </p>
                )}

                {cert.credential_id && (
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Credential ID: {cert.credential_id}
                  </p>
                )}

                <div className="mt-auto pt-3 flex flex-wrap gap-3">
                  {cert.file_url && cert.file_type === "pdf" && (
                    <a
                      href={resolveAssetUrl(cert.file_url)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      <FileText className="h-4 w-4" /> View PDF Certificate
                    </a>
                  )}
                  {cert.credential_url && (
                    <a
                      href={cert.credential_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      <ExternalLink className="h-4 w-4" /> Verify Credential
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
