import { useEffect, useState } from "react";
import { Award, BookOpen, Calendar, GraduationCap } from "lucide-react";
import api from "../services/api";
import SectionHeader from "../components/common/SectionHeader";
import { ErrorBanner, LoadingSpinner } from "../components/common/LoadingSpinner";

export default function EducationPage() {
  const [education, setEducation] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/api/education")
      .then((res) => setEducation(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load education."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeader
        eyebrow="Academic Background"
        title="Education & Coursework"
        subtitle="Vertical academic timeline highlighting degree programs, CGPA, coursework, and academic honors."
      />

      <ErrorBanner message={error} />

      {loading ? (
        <LoadingSpinner label="Loading education timeline..." />
      ) : (
        <div className="relative border-l-2 border-indigo-500/30 pl-8 space-y-10 ml-3">
          {education.map((edu) => (
            <article key={edu.id} className="relative glass-card rounded-3xl p-6 sm:p-8">
              <span className="absolute -left-[43px] top-7 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white shadow ring-4 ring-white dark:ring-slate-950">
                <GraduationCap className="h-3.5 w-3.5" />
              </span>

              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    {edu.degree}
                  </h2>
                  {edu.branch && (
                    <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                      {edu.branch}
                    </p>
                  )}
                  <p className="mt-1 text-base font-medium text-slate-700 dark:text-slate-300">
                    {edu.institution_name}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-1.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                    <Calendar className="h-3.5 w-3.5" />
                    {edu.start_year} – {edu.end_year}
                  </span>
                  {edu.cgpa && (
                    <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                      CGPA / Score: {edu.cgpa}
                    </span>
                  )}
                </div>
              </div>

              {edu.description && (
                <p className="mt-4 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {edu.description}
                </p>
              )}

              {(edu.relevant_coursework || []).length > 0 && (
                <div className="mt-5">
                  <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                    <BookOpen className="h-3.5 w-3.5" /> Relevant Coursework
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {edu.relevant_coursework.map((course) => (
                      <span
                        key={course}
                        className="rounded-lg bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-300"
                      >
                        {course}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {edu.certifications_note && (
                <div className="mt-4 flex items-start gap-2 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 p-3 text-xs text-slate-600 dark:text-slate-300">
                  <Award className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                  <span>{edu.certifications_note}</span>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
