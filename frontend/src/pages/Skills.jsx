import React, { useEffect, useState } from "react";
import { Plus, Trash2, Loader2 } from "lucide-react";
import api from "../api/client.js";

const LEVELS = ["beginner", "intermediate", "advanced"];
const LEVEL_COLOR = {
  beginner: "bg-teal-50 text-teal-700",
  intermediate: "bg-teal-100 text-teal-700",
  advanced: "bg-teal-600 text-white",
};

export default function Skills() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: "", level: "beginner", progress: 0 });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    api.get("/skills").then(({ data }) => setSkills(data.data)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const addSkill = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await api.post("/skills", form);
      setForm({ name: "", level: "beginner", progress: 0 });
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not add skill.");
    } finally {
      setSaving(false);
    }
  };

  const updateProgress = async (skill, progress) => {
    setSkills((prev) => prev.map((s) => (s.id === skill.id ? { ...s, progress } : s)));
    await api.put(`/skills/${skill.id}`, { progress: Number(progress) });
  };

  const updateLevel = async (skill, level) => {
    setSkills((prev) => prev.map((s) => (s.id === skill.id ? { ...s, level } : s)));
    await api.put(`/skills/${skill.id}`, { level });
  };

  const remove = async (id) => {
    setSkills((prev) => prev.filter((s) => s.id !== id));
    await api.delete(`/skills/${id}`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6">
        <h2 className="text-sm font-semibold text-slate-900">Add a skill</h2>
        <form onSubmit={addSkill} className="mt-4 flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-[160px]">
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Skill name</label>
            <input
              required value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. React, SQL, Docker"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Level</label>
            <select
              value={form.level}
              onChange={(e) => setForm({ ...form, level: e.target.value })}
              className="border border-slate-200 rounded-lg px-3 py-2 text-sm capitalize focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <button
            type="submit" disabled={saving}
            className="flex items-center gap-1.5 bg-teal-500 hover:bg-teal-400 text-white text-sm font-semibold rounded-lg px-4 py-2 disabled:opacity-50"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
            Add skill
          </button>
        </form>
        {error && <p className="text-rose-500 text-xs mt-2">{error}</p>}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6">
        <h2 className="text-sm font-semibold text-slate-900">Your skills</h2>

        {loading ? (
          <p className="text-slate-400 text-sm mt-4">Loading…</p>
        ) : skills.length === 0 ? (
          <p className="text-slate-400 text-sm mt-4">No skills yet — add your first one above.</p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {skills.map((s) => (
              <div key={s.id} className="py-4 flex flex-wrap items-center gap-4">
                <div className="min-w-[140px]">
                  <p className="text-sm font-medium text-slate-900">{s.name}</p>
                  <select
                    value={s.level}
                    onChange={(e) => updateLevel(s, e.target.value)}
                    className={`mt-1 text-xs font-medium rounded-full px-2 py-0.5 capitalize border-0 ${LEVEL_COLOR[s.level]}`}
                  >
                    {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                <div className="flex-1 min-w-[160px] flex items-center gap-3">
                  <input
                    type="range" min={0} max={100} value={s.progress}
                    onChange={(e) => updateProgress(s, e.target.value)}
                    className="flex-1 accent-teal-500"
                  />
                  <span className="text-xs font-medium text-slate-500 w-10 text-right tabular-nums">{s.progress}%</span>
                </div>
                <button onClick={() => remove(s.id)} className="p-2 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-500">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
