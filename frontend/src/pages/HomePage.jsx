import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Download,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Sparkles,
  Terminal,
} from "lucide-react";
import api, { resolveAssetUrl } from "../services/api";
import { useTypingEffect } from "../hooks/useTypingEffect";
import ProjectCard from "../components/projects/ProjectCard";
import ProjectModal from "../components/projects/ProjectModal";
import { LoadingSpinner } from "../components/common/LoadingSpinner";

export default function HomePage({ profile }) {
  const [featuredProjects, setFeaturedProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(true);

  const typedRole = useTypingEffect(
    profile?.typing_roles?.length
      ? profile.typing_roles
      : ["Python Developer", "AI/ML Engineer", "Full Stack Developer", "Problem Solver"]
  );

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/api/projects"), api.get("/api/skills")])
      .then(([projRes, skillRes]) => {
        if (!active) return;
        const featured = projRes.data.filter((p) => p.is_featured);
        setFeaturedProjects((featured.length ? featured : projRes.data).slice(0, 3));
        setSkills(skillRes.data.slice(0, 12));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const githubLink = profile?.social_links?.find((s) =>
    s.platform.toLowerCase().includes("github")
  );
  const linkedinLink = profile?.social_links?.find((s) =>
    s.platform.toLowerCase().includes("linkedin")
  );

  return (
    <div className="space-y-20 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 sm:pt-20 sm:pb-24">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-indigo-500/15 blur-3xl animate-pulse-slow" />
          <div className="absolute top-32 right-1/4 h-80 w-80 rounded-full bg-cyan-500/15 blur-3xl animate-pulse-slow" />
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 space-y-6 animate-fade-in-up">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                <Sparkles className="h-3.5 w-3.5" />
                Open to Software Engineering &amp; AI/ML Opportunities
              </div>

              <div className="space-y-2">
                <p className="text-sm font-mono uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  Hello, I&apos;m
                </p>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {profile?.full_name || "[YOUR NAME]"}
                </h1>
                <p className="text-lg sm:text-xl font-semibold text-slate-700 dark:text-slate-200">
                  {profile?.headline ||
                    "AI/ML Engineer | Python Developer | Full Stack Developer"}
                </p>
              </div>

              <div className="flex items-center gap-2 font-mono text-base sm:text-lg text-indigo-600 dark:text-indigo-400 min-h-[2rem]">
                <Terminal className="h-5 w-5 shrink-0" />
                <span>{typedRole}</span>
                <span className="inline-block h-5 w-0.5 bg-indigo-500 animate-pulse" />
              </div>

              <p className="max-w-2xl text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
                {profile?.short_intro ||
                  "Building intelligent ML applications, high-performance FastAPI backends, and responsive React.js web experiences."}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={resolveAssetUrl("/api/resume")}
                  download
                  className="btn-primary"
                >
                  <Download className="h-4 w-4" /> Download Resume
                </a>
                <Link to="/projects" className="btn-secondary">
                  View Projects <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/contact" className="btn-secondary">
                  <Mail className="h-4 w-4" /> Contact Me
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2 text-sm text-slate-600 dark:text-slate-400">
                {githubLink && (
                  <a
                    href={githubLink.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 px-3.5 py-2 font-medium hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
                  >
                    <Github className="h-4 w-4" /> GitHub
                  </a>
                )}
                {linkedinLink && (
                  <a
                    href={linkedinLink.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 px-3.5 py-2 font-medium hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
                  >
                    <Linkedin className="h-4 w-4" /> LinkedIn
                  </a>
                )}
                {profile?.location && (
                  <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm">
                    <MapPin className="h-4 w-4 text-indigo-500" />
                    {profile.location}
                  </span>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center">
              <div className="relative">
                <div className="absolute -inset-3 rounded-3xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-cyan-500 opacity-30 blur-xl animate-pulse-slow" />
                <div className="relative rounded-3xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-3 shadow-2xl animate-float">
                  <img
                    src={resolveAssetUrl(
                      profile?.profile_image_url || "/uploads/profile/avatar_placeholder.png"
                    )}
                    alt={profile?.full_name || "Developer Profile"}
                    className="h-72 w-72 sm:h-80 sm:w-80 rounded-2xl object-cover"
                  />
                  <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-100 dark:bg-slate-800/90 px-4 py-2.5 text-xs">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      Full Stack Python &amp; AI/ML
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                      Available
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Tech Stack Snapshot */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="glass-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Core Engineering Stack
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Production technologies across backend APIs, machine learning, and modern UI.
              </p>
            </div>
            <Link to="/skills" className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1">
              Explore all skills <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {skills.map((skill) => (
              <span
                key={skill.id}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                {skill.name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Selected Work
            </span>
            <h2 className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
              Featured Projects
            </h2>
          </div>
          <Link to="/projects" className="btn-secondary self-start sm:self-auto">
            View All Projects <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading featured projects..." />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onViewDetails={setSelectedProject}
              />
            ))}
          </div>
        )}
      </section>

      {/* Recruiter CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 p-8 sm:p-12 text-white shadow-xl">
          <div className="max-w-2xl space-y-4">
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Looking for a Python, FastAPI, or AI/ML Engineer?
            </h2>
            <p className="text-indigo-100 text-sm sm:text-base leading-relaxed">
              Explore my resume, inspect live projects, or send a message directly through the contact form.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-indigo-700 shadow hover:bg-indigo-50 transition"
              >
                Get In Touch <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/resume"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition"
              >
                View Resume
              </Link>
            </div>
          </div>
        </div>
      </section>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
