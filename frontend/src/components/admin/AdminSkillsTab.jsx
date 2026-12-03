import { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import api from "../../services/api";

const CATEGORIES = [
  "Programming Languages",
  "Frontend",
  "Backend",
  "Database",
  "AI/ML",
  "Developer Tools",
];

export default function AdminSkillsTab({ skills, refresh, notify }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [proficiency, setProficiency] = useState("");
  const [draftValues, setDraftValues] = useState({});

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post("/api/skills", {
        name: name.trim(),
        category,
        proficiency: proficiency === "" ? null : Number(proficiency),
      });
      setName("");
      setProficiency("");
      notify("success", "Skill added.");
      await refresh();
    } catch (err) {
      notify("error", err.response?.data?.detail || "Failed to add skill.");
    }
  };

  const handleSaveProficiency = async (skill) => {
    const raw =
      draftValues[skill.id] !== undefined
        ? draftValues[skill.id]
        : skill.proficiency ?? "";
    const parsed = raw === "" ? null : Number(raw);
    if (parsed !== null && (Number.isNaN(parsed) || parsed < 0 || parsed > 100)) {
      notify("error", "Proficiency must be between 0 and 100 (or leave empty).");
      return;
    }
    try {
      await api.put(`/api/skills/${skill.id}`, { proficiency: parsed });
      notify("success", `Updated ${skill.name} proficiency.`);
      await refresh();
    } catch (err) {
      notify("error", err.response?.data?.detail || "Failed to update skill.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this skill?")) return;
    try {
      await api.delete(`/api/skills/${id}`);
      notify("success", "Skill removed.");
      await refresh();
    } catch (err) {
      notify("error", err.response?.data?.detail || "Failed to delete skill.");
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleCreate} className="glass-card rounded-2xl p-6 space-y-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          Add Technical Skill
        </h3>
        <div className="grid gap-4 sm:grid-cols-4">
          <input
            type="text"
            required
            placeholder="Skill name (e.g. Docker)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-field"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input-field"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input
            type="number"
            min={0}
            max={100}
            placeholder="Proficiency % (optional)"
            value={proficiency}
            onChange={(e) => setProficiency(e.target.value)}
            className="input-field"
          />
          <button type="submit" className="btn-primary">
            <Plus className="h-4 w-4" /> Add Skill
          </button>
        </div>
      </form>

      <div className="glass-card rounded-2xl p-6 space-y-3">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          Configure Skill Proficiencies
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Set your real proficiency (0–100%) for each skill or leave blank to display &ldquo;Not configured&rdquo;.
        </p>

        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {skills.map((skill) => {
            const val =
              draftValues[skill.id] !== undefined
                ? draftValues[skill.id]
                : skill.proficiency ?? "";
            return (
              <div
                key={skill.id}
                className="py-3 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <span className="font-semibold text-sm text-slate-900 dark:text-white">
                    {skill.name}
                  </span>
                  <span className="ml-2 rounded-lg bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs text-slate-500">
                    {skill.category}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    placeholder="Not set"
                    value={val}
                    onChange={(e) =>
                      setDraftValues({ ...draftValues, [skill.id]: e.target.value })
                    }
                    className="input-field w-28 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveProficiency(skill)}
                    className="btn-secondary text-xs py-1.5 px-3"
                  >
                    <Save className="h-3.5 w-3.5" /> Save
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(skill.id)}
                    className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-600 dark:text-rose-300 hover:bg-rose-500/20"
                    aria-label={`Delete ${skill.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
