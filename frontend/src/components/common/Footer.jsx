import { Link } from "react-router-dom";
import { Code2, Github, Linkedin, Mail, ExternalLink } from "lucide-react";

export default function Footer({ profile }) {
  const year = new Date().getFullYear();
  const socialLinks = profile?.social_links || [];

  const renderIcon = (platform = "") => {
    const p = platform.toLowerCase();
    if (p.includes("github")) return <Github className="h-4 w-4" />;
    if (p.includes("linkedin")) return <Linkedin className="h-4 w-4" />;
    return <ExternalLink className="h-4 w-4" />;
  };

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-white/70 dark:bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3 items-center">
          <div>
            <Link to="/" className="inline-flex items-center gap-2 font-display text-lg font-bold">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
                <Code2 className="h-4 w-4" />
              </span>
              <span>{profile?.full_name || "[YOUR NAME]"}</span>
            </Link>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-xs">
              {profile?.headline || "AI/ML Engineer | Python Developer | Full Stack Developer"}
            </p>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600 dark:text-slate-400 md:justify-center">
            <Link to="/about" className="hover:text-indigo-600 dark:hover:text-indigo-400">About</Link>
            <Link to="/skills" className="hover:text-indigo-600 dark:hover:text-indigo-400">Skills</Link>
            <Link to="/projects" className="hover:text-indigo-600 dark:hover:text-indigo-400">Projects</Link>
            <Link to="/resume" className="hover:text-indigo-600 dark:hover:text-indigo-400">Resume</Link>
            <Link to="/contact" className="hover:text-indigo-600 dark:hover:text-indigo-400">Contact</Link>
          </div>

          <div className="flex items-center gap-3 md:justify-end">
            {socialLinks.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                title={link.label}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
              >
                {renderIcon(link.platform)}
              </a>
            ))}
            {profile?.email && (
              <a
                href={`mailto:${profile.email}`}
                title="Email"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
              >
                <Mail className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200/80 dark:border-slate-800/80 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p>&copy; {year} {profile?.full_name || "[YOUR NAME]"}. Built with FastAPI, React.js &amp; MySQL.</p>
          <Link to="/admin/login" className="hover:text-indigo-500 transition">
            Portfolio Owner Admin Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
