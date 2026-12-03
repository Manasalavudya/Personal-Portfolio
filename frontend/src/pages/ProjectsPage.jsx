import { useEffect, useMemo, useState } from "react";
import { Filter, Search } from "lucide-react";
import api from "../services/api";
import SectionHeader from "../components/common/SectionHeader";
import ProjectCard from "../components/projects/ProjectCard";
import ProjectModal from "../components/projects/ProjectModal";
import { ErrorBanner, LoadingSpinner } from "../components/common/LoadingSpinner";

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedTech, setSelectedTech] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeProject, setActiveProject] = useState(null);

  useEffect(() => {
    api
      .get("/api/projects")
      .then((res) => setProjects(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load projects."))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const set = new Set(projects.map((p) => p.category).filter(Boolean));
    return ["All", ...Array.from(set)];
  }, [projects]);

  const technologies = useMemo(() => {
    const set = new Set();
    projects.forEach((p) => (p.technologies || []).forEach((t) => set.add(t)));
    return ["All", ...Array.from(set).sort()];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const catMatch =
        selectedCategory === "All" || p.category === selectedCategory;
      const techMatch =
        selectedTech === "All" || (p.technologies || []).includes(selectedTech);
      const q = searchQuery.trim().toLowerCase();
      const searchMatch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.short_description.toLowerCase().includes(q) ||
        (p.technologies || []).some((t) => t.toLowerCase().includes(q));
      return catMatch && techMatch && searchMatch;
    });
  }, [projects, selectedCategory, selectedTech, searchQuery]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <SectionHeader
        eyebrow="Portfolio"
        title="Projects & Case Studies"
        subtitle="Full-stack web applications and AI/ML engineering systems. Filter by category, technology, or keyword."
      />

      <ErrorBanner message={error} />

      {/* Filter Bar */}
      <div className="glass-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects or tech..."
              className="input-field pl-10"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400 shrink-0" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="input-field"
              aria-label="Filter by category"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  Category: {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={selectedTech}
              onChange={(e) => setSelectedTech(e.target.value)}
              className="input-field"
              aria-label="Filter by technology"
            >
              {technologies.map((tech) => (
                <option key={tech} value={tech}>
                  Technology: {tech}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading projects..." />
      ) : filteredProjects.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center text-slate-500 dark:text-slate-400">
          No projects match the selected filters.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onViewDetails={setActiveProject}
            />
          ))}
        </div>
      )}

      <ProjectModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
      />
    </div>
  );
}
