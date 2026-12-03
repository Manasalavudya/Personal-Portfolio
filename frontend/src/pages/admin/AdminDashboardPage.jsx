import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Award,
  Briefcase,
  FolderGit2,
  GraduationCap,
  LayoutDashboard,
  Link2,
  LogOut,
  Mail,
  User,
  Wrench,
} from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { LoadingSpinner } from "../../components/common/LoadingSpinner";
import AdminOverviewTab from "../../components/admin/AdminOverviewTab";
import AdminProfileTab from "../../components/admin/AdminProfileTab";
import AdminProjectsTab from "../../components/admin/AdminProjectsTab";
import AdminSkillsTab from "../../components/admin/AdminSkillsTab";
import AdminEducationTab from "../../components/admin/AdminEducationTab";
import AdminExperienceTab from "../../components/admin/AdminExperienceTab";
import AdminCertificationsTab from "../../components/admin/AdminCertificationsTab";
import AdminMessagesTab from "../../components/admin/AdminMessagesTab";
import AdminSocialTab from "../../components/admin/AdminSocialTab";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "profile", label: "Profile & Resume", icon: User },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "skills", label: "Skills", icon: Wrench },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "certifications", label: "Certifications", icon: Award },
  { id: "messages", label: "Messages", icon: Mail },
  { id: "social", label: "Social Links", icon: Link2 },
];

export default function AdminDashboardPage({ onGlobalProfileChange }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ type: "", text: "" });

  const [summary, setSummary] = useState(null);
  const [profile, setProfile] = useState(null);
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [education, setEducation] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [messages, setMessages] = useState([]);
  const [socialLinks, setSocialLinks] = useState([]);

  const notify = useCallback((type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast({ type: "", text: "" }), 4000);
  }, []);

  const loadAll = useCallback(async () => {
    try {
      const [
        summaryRes,
        profileRes,
        projectsRes,
        skillsRes,
        eduRes,
        expRes,
        certRes,
        msgRes,
        socialRes,
      ] = await Promise.all([
        api.get("/api/analytics/dashboard"),
        api.get("/api/profile"),
        api.get("/api/projects"),
        api.get("/api/skills"),
        api.get("/api/education"),
        api.get("/api/experiences"),
        api.get("/api/certifications"),
        api.get("/api/contact/messages"),
        api.get("/api/social-links", { params: { include_hidden: true } }),
      ]);

      setSummary(summaryRes.data);
      setProfile(profileRes.data);
      onGlobalProfileChange?.(profileRes.data);
      setProjects(projectsRes.data);
      setSkills(skillsRes.data);
      setEducation(eduRes.data);
      setExperiences(expRes.data);
      setCertifications(certRes.data);
      setMessages(msgRes.data);
      setSocialLinks(socialRes.data);
    } catch (err) {
      notify("error", err.response?.data?.detail || "Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  }, [notify, onGlobalProfileChange]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleLogout = async () => {
    await logout();
    navigate("/admin/login");
  };

  if (loading) {
    return <LoadingSpinner label="Loading Admin Dashboard..." />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="glass-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Portfolio Admin Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Signed in as <span className="font-semibold text-indigo-600 dark:text-indigo-400">{user?.username}</span>
          </p>
        </div>

        <button type="button" onClick={handleLogout} className="btn-secondary text-xs">
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </div>

      {toast.text && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            toast.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
          }`}
        >
          {toast.text}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="glass-card rounded-2xl p-2 flex lg:flex-col gap-1 overflow-x-auto">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap transition ${
                    isActive
                      ? "bg-indigo-600 text-white shadow"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <main className="lg:col-span-9">
          {activeTab === "overview" && (
            <AdminOverviewTab summary={summary} onSwitchTab={setActiveTab} />
          )}
          {activeTab === "profile" && profile && (
            <AdminProfileTab
              profile={profile}
              onProfileUpdated={(updated) => {
                setProfile(updated);
                onGlobalProfileChange?.(updated);
              }}
              notify={notify}
            />
          )}
          {activeTab === "projects" && (
            <AdminProjectsTab projects={projects} refresh={loadAll} notify={notify} />
          )}
          {activeTab === "skills" && (
            <AdminSkillsTab skills={skills} refresh={loadAll} notify={notify} />
          )}
          {activeTab === "education" && (
            <AdminEducationTab items={education} refresh={loadAll} notify={notify} />
          )}
          {activeTab === "experience" && (
            <AdminExperienceTab items={experiences} refresh={loadAll} notify={notify} />
          )}
          {activeTab === "certifications" && (
            <AdminCertificationsTab items={certifications} refresh={loadAll} notify={notify} />
          )}
          {activeTab === "messages" && (
            <AdminMessagesTab messages={messages} refresh={loadAll} notify={notify} />
          )}
          {activeTab === "social" && (
            <AdminSocialTab links={socialLinks} refresh={loadAll} notify={notify} />
          )}
        </main>
      </div>
    </div>
  );
}
