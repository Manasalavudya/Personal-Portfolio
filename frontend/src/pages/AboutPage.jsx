import { useEffect, useState } from "react";
import { Compass, Cpu, GraduationCap, Target, UserCheck } from "lucide-react";
import api from "../services/api";
import SectionHeader from "../components/common/SectionHeader";
import { LoadingSpinner } from "../components/common/LoadingSpinner";

export default function AboutPage({ profile }) {
  const [education, setEducation] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/api/education")
      .then((res) => setEducation(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const primaryEdu = education[0];

  const cards = [
    {
      title: "Career Objectives",
      icon: Target,
      color: "text-indigo-500",
      bg: "bg-indigo-500/10",
      body: profile?.career_objectives,
    },
    {
      title: "Technical Interests",
      icon: Cpu,
      color: "text-cyan-500",
      bg: "bg-cyan-500/10",
      body: profile?.technical_interests,
    },
    {
      title: "Professional Goals",
      icon: Compass,
      color: "text-violet-500",
      bg: "bg-violet-500/10",
      body: profile?.professional_goals,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <SectionHeader
        eyebrow="About Me"
        title={`Meet ${profile?.full_name || "[YOUR NAME]"}`}
        subtitle="Background, academic journey, engineering focus, and career roadmap."
      />

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 glass-card rounded-3xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <UserCheck className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Professional Introduction
            </h2>
          </div>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
            {profile?.about_intro}
          </p>
        </div>

        <div className="lg:col-span-5 glass-card rounded-3xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <GraduationCap className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Academic Snapshot
            </h2>
          </div>
          {loading ? (
            <LoadingSpinner label="Loading academic details..." />
          ) : primaryEdu ? (
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4 border-b border-slate-200/70 dark:border-slate-800 pb-2">
                <dt className="text-slate-500 dark:text-slate-400">College</dt>
                <dd className="font-semibold text-right text-slate-900 dark:text-white">
                  {primaryEdu.institution_name}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-200/70 dark:border-slate-800 pb-2">
                <dt className="text-slate-500 dark:text-slate-400">Degree</dt>
                <dd className="font-semibold text-right text-slate-900 dark:text-white">
                  {primaryEdu.degree}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-200/70 dark:border-slate-800 pb-2">
                <dt className="text-slate-500 dark:text-slate-400">Specialization</dt>
                <dd className="font-semibold text-right text-slate-900 dark:text-white">
                  {primaryEdu.branch || "Computer Science"}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-200/70 dark:border-slate-800 pb-2">
                <dt className="text-slate-500 dark:text-slate-400">Graduation Year</dt>
                <dd className="font-semibold text-right text-slate-900 dark:text-white">
                  {primaryEdu.end_year}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">CGPA</dt>
                <dd className="font-semibold text-right text-indigo-600 dark:text-indigo-400">
                  {primaryEdu.cgpa || "Add in Admin"}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-slate-500">No education entries added yet.</p>
          )}
        </div>
      </div>

      {/* Cards for Objectives, Interests, Goals */}
      <div className="grid gap-6 md:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="glass-card rounded-2xl p-6 space-y-3">
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.bg} ${card.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {card.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {card.body || "Update this section in the Admin Dashboard."}
              </p>
            </div>
          );
        })}
      </div>

      {/* Education Timeline */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Education Timeline
        </h2>
        <div className="relative border-l-2 border-indigo-500/30 pl-6 space-y-8 ml-3">
          {education.map((item) => (
            <div key={item.id} className="relative glass-card rounded-2xl p-6">
              <span className="absolute -left-[33px] top-6 h-4 w-4 rounded-full border-4 border-white dark:border-slate-950 bg-indigo-600" />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {item.degree} {item.branch ? `— ${item.branch}` : ""}
                </h3>
                <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                  {item.start_year} – {item.end_year}
                </span>
              </div>
              <p className="mt-1 text-sm font-medium text-slate-700 dark:text-slate-300">
                {item.institution_name} {item.cgpa ? `• CGPA: ${item.cgpa}` : ""}
              </p>
              {item.description && (
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  {item.description}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
