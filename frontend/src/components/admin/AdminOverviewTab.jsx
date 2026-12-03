import { Award, Eye, FolderGit2, Mail, Users } from "lucide-react";

export default function AdminOverviewTab({ summary, onSwitchTab }) {
  if (!summary) return null;

  const stats = [
    {
      label: "Total Visitors",
      value: summary.total_visitors,
      sub: `${summary.unique_visitors} unique visitors`,
      icon: Eye,
      color: "text-indigo-500",
      bg: "bg-indigo-500/10",
    },
    {
      label: "Total Projects",
      value: summary.total_projects,
      sub: `${summary.total_skills} skills listed`,
      icon: FolderGit2,
      color: "text-cyan-500",
      bg: "bg-cyan-500/10",
    },
    {
      label: "Contact Messages",
      value: summary.total_contact_messages,
      sub: `${summary.unread_messages} unread`,
      icon: Mail,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Certifications",
      value: summary.total_certifications,
      sub: "Certificates & awards",
      icon: Award,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="glass-card rounded-2xl p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {stat.label}
                </span>
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="text-3xl font-extrabold text-slate-900 dark:text-white">
                {stat.value}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{stat.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Recent Contact Messages
            </h3>
            <button
              type="button"
              onClick={() => onSwitchTab("messages")}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Manage all
            </button>
          </div>
          {summary.recent_messages.length === 0 ? (
            <p className="text-sm text-slate-500">No messages received yet.</p>
          ) : (
            <div className="space-y-3">
              {summary.recent_messages.map((msg) => (
                <div
                  key={msg.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 text-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {msg.full_name}
                    </span>
                    <span className="text-xs text-slate-400">
                      {new Date(msg.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-indigo-600 dark:text-indigo-400">{msg.email}</p>
                  <p className="mt-1 font-medium text-slate-700 dark:text-slate-200">
                    {msg.subject}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-indigo-500" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Top Visited Pages
            </h3>
          </div>
          {summary.top_pages.length === 0 ? (
            <p className="text-sm text-slate-500">No visits recorded yet.</p>
          ) : (
            <div className="space-y-2.5">
              {summary.top_pages.map((p) => (
                <div
                  key={p.page_path}
                  className="flex items-center justify-between rounded-xl bg-slate-100/80 dark:bg-slate-800/60 px-3.5 py-2.5 text-sm"
                >
                  <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
                    {p.page_path}
                  </span>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">
                    {p.visits}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
