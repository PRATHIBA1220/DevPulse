import React, { useEffect, useState } from "react";
import { Plus, Trash2, Github, Loader2 } from "lucide-react";
import api from "../api/client.js";

const STATUSES = ["planning", "active", "completed"];
const STATUS_COLOR = {
  planning: "bg-slate-100 text-slate-600",
  active: "bg-amber-100 text-amber-700",
  completed: "bg-teal-100 text-teal-700",
};

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", github_url: "" });

  const load = () => {
    setLoading(true);
    api.get("/projects").then(({ data }) => setProjects(data.data)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const addProject = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/projects", form);
      setForm({ name: "", github_url: "" });
      load();
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (p, status) => {
    setProjects((prev) => prev.map((x) => (x.id === p.id ? { ...x, status } : x)));
    await api.put(`/projects/${p.id}`, { status });
  };

  const updateCompletion = async (p, completion_pct) => {
    setProjects((prev) => prev.map((x) => (x.id === p.id ? { ...x, completion_pct } : x)));
    await api.put(`/projects/${p.id}`, { completion_pct: Number(completion_pct) });
  };

  const remove = async (id) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    await api.delete(`/projects/${id}`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6">
        <h2 className="text-sm font-semibold text-slate-900">Add a project</h2>
        <form onSubmit={addProject} className="mt-4 grid gap-3 md:grid-cols-3">
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. DevPulse API"
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
          <input value={form.github_url} onChange={(e) => setForm({ ...form, github_url: e.target.value })}
            placeholder="https://github.com/you/repo (optional)"
            className="md:col-span-2 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
          <button type="submit" disabled={saving}
            className="md:col-span-3 flex items-center justify-center gap-1.5 bg-teal-500 hover:bg-teal-400 text-white text-sm font-semibold rounded-lg px-4 py-2 disabled:opacity-50">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
            Add project
          </button>
        </form>
      </div>

      {loading ? (
        <p className="text-slate-400 text-sm">Loading…</p>
      ) : projects.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-10 text-center text-slate-400 text-sm">
          No projects yet — add your first one above.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {projects.map((p) => (
            <div key={p.id} className="bg-white rounded-2xl border border-slate-200 shadow-card p-5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">{p.name}</h3>
                <button onClick={() => remove(p.id)} className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-500 shrink-0">
                  <Trash2 size={14} />
                </button>
              </div>

              {p.github_url && (
                <a href={p.github_url} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-slate-400 hover:text-teal-600 mt-1 truncate">
                  <Github size={12} /> <span className="truncate">{p.github_url.replace("https://", "")}</span>
                </a>
              )}

              <select value={p.status} onChange={(e) => updateStatus(p, e.target.value)}
                className={`mt-3 text-xs font-medium rounded-full px-2 py-0.5 border-0 capitalize ${STATUS_COLOR[p.status]}`}>
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>

              <div className="mt-4">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                  <span>Completion</span>
                  <span className="font-medium text-slate-600 tabular-nums">{p.completion_pct}%</span>
                </div>
                <input type="range" min={0} max={100} value={p.completion_pct}
                  onChange={(e) => updateCompletion(p, e.target.value)}
                  className="w-full accent-teal-500" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
