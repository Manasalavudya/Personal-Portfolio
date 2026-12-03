import { useEffect, useMemo, useState } from "react";
import { Brain, Code2, Database, Layers, Server, Wrench } from "lucide-react";
import api from "../services/api";
import SectionHeader from "../components/common/SectionHeader";
import { ErrorBanner, LoadingSpinner } from "../components/common/LoadingSpinner";

const CATEGORY_ORDER = [
  "Programming Languages",
  "Frontend",
  "Backend",
  "Database",
  "AI/ML",
  "Developer Tools",
];

const CATEGORY_ICONS = {
  "Programming Languages": Code2,
  Frontend: Layers,
  Backend: Server,
  Database: Database,
  "AI/ML": Brain,
  "Developer Tools": Wrench,
};

export default function SkillsPage() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/api/skills")
      .then((res) => setSkills(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load skills."))
      .finally(() => setLoading(false));
  }, []);

  const grouped = useMemo(() => {
    const map = new Map();
    for (const cat of CATEGORY_ORDER) {
      map.set(cat, []);
    }
    for (const skill of skills) {
      if (!map.has(skill.category)) map.set(skill.category, []);
      map.get(skill.category).push(skill);
    }
    return Array.from(map.entries()).filter(([, list]) => list.length > 0);
  }, [skills]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeader
        eyebrow="Capabilities"
        title="Technical Skills"
        subtitle="Categorized technical stack managed via the Admin Dashboard. Proficiency bars reflect only owner-configured levels."
      />

      <ErrorBanner message={error} />

      {loading ? (
        <LoadingSpinner label="Loading technical skills..." />
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {grouped.map(([category, items]) => {
            const Icon = CATEGORY_ICONS[category] || Code2;
            return (
              <section key={category} className="glass-card rounded-3xl p-6 sm:p-7 space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                      {category}
                    </h2>
                  </div>
                  <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                    {items.length} skills
                  </span>
                </div>

                <div className="space-y-4">
                  {items.map((skill) => {
                    const hasProficiency =
                      skill.proficiency !== null && skill.proficiency !== undefined;
                    return (
                      <div key={skill.id} className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {skill.name}
                          </span>
                          {hasProficiency ? (
                            <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                              {skill.proficiency}%
                            </span>
                          ) : (
                            <span className="text-xs italic text-slate-400 dark:text-slate-500">
                              Proficiency not configured
                            </span>
                          )}
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                          {hasProficiency ? (
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 transition-all duration-700"
                              style={{ width: `${skill.proficiency}%` }}
                            />
                          ) : (
                            <div className="h-full w-full bg-slate-200/70 dark:bg-slate-800/70" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
