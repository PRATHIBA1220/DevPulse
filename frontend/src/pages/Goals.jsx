import React, { useEffect, useState } from "react";
import { Plus, Trash2, Check, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import api from "../api/client.js";

const STATUSES = ["pending", "in_progress", "completed"];
const STATUS_LABEL = { pending: "Pending", in_progress: "In progress", completed: "Completed" };
const STATUS_COLOR = {
  pending: "bg-slate-100 text-slate-600",
  in_progress: "bg-amber-100 text-amber-700",
  completed: "bg-teal-100 text-teal-700",
};

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: "", description: "", due_date: "" });
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const [taskDrafts, setTaskDrafts] = useState({});

  const load = () => {
    setLoading(true);
    api.get("/goals").then(({ data }) => setGoals(data.data)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const addGoal = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { title: form.title, description: form.description };
      if (form.due_date) payload.due_date = form.due_date;
      await api.post("/goals", payload);
      setForm({ title: "", description: "", due_date: "" });
      load();
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (goal, status) => {
    setGoals((prev) => prev.map((g) => (g.id === goal.id ? { ...g, status } : g)));
    await api.put(`/goals/${goal.id}`, { status });
  };

  const removeGoal = async (id) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
    await api.delete(`/goals/${id}`);
  };

  const addTask = async (goalId) => {
    const title = (taskDrafts[goalId] || "").trim();
    if (!title) return;
    const { data } = await api.post(`/goals/${goalId}/tasks`, { title });
    setGoals((prev) => prev.map((g) => (g.id === goalId ? data.data : g)));
    setTaskDrafts((prev) => ({ ...prev, [goalId]: "" }));
  };

  const toggleTask = async (goalId, taskId) => {
    const { data } = await api.put(`/goals/${goalId}/tasks/${taskId}`);
    setGoals((prev) => prev.map((g) => (g.id === goalId ? data.data : g)));
  };

  const deleteTask = async (goalId, taskId) => {
    const { data } = await api.delete(`/goals/${goalId}/tasks/${taskId}`);
    setGoals((prev) => prev.map((g) => (g.id === goalId ? data.data : g)));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6">
        <h2 className="text-sm font-semibold text-slate-900">Create a goal</h2>
        <form onSubmit={addGoal} className="mt-4 grid gap-3 md:grid-cols-3">
          <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Master Flask REST APIs"
            className="md:col-span-2 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
          <input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })}
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="What does done look like? (optional)"
            className="md:col-span-3 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" rows={2} />
          <button type="submit" disabled={saving}
            className="md:col-span-3 flex items-center justify-center gap-1.5 bg-teal-500 hover:bg-teal-400 text-white text-sm font-semibold rounded-lg px-4 py-2 disabled:opacity-50">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
            Create goal
          </button>
        </form>
      </div>

      {loading ? (
        <p className="text-slate-400 text-sm">Loading…</p>
      ) : goals.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-10 text-center text-slate-400 text-sm">
          No goals yet — create your first one above.
        </div>
      ) : (
        <div className="space-y-3">
          {goals.map((g) => {
            const done = g.tasks.filter((t) => t.is_done).length;
            const isOpen = expanded === g.id;
            return (
              <div key={g.id} className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
                <div className="p-5 flex items-start gap-4">
                  <button onClick={() => setExpanded(isOpen ? null : g.id)} className="mt-0.5 text-slate-400 hover:text-slate-600">
                    {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">{g.title}</h3>
                      <select value={g.status} onChange={(e) => updateStatus(g, e.target.value)}
                        className={`text-xs font-medium rounded-full px-2 py-0.5 border-0 ${STATUS_COLOR[g.status]}`}>
                        {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                      </select>
                      {g.due_date && <span className="text-xs text-slate-400">Due {g.due_date}</span>}
                    </div>
                    {g.description && <p className="text-sm text-slate-500 mt-1">{g.description}</p>}
                    {g.tasks.length > 0 && (
                      <p className="text-xs text-slate-400 mt-2">{done}/{g.tasks.length} tasks done</p>
                    )}
                  </div>
                  <button onClick={() => removeGoal(g.id)} className="p-2 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-500">
                    <Trash2 size={16} />
                  </button>
                </div>

                {isOpen && (
                  <div className="border-t border-slate-100 bg-slate-50 p-5">
                    <ul className="space-y-2">
                      {g.tasks.map((t) => (
                        <li key={t.id} className="flex items-center gap-2 group">
                          <button onClick={() => toggleTask(g.id, t.id)}
                            className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${t.is_done ? "bg-teal-500 border-teal-500" : "border-slate-300 bg-white"}`}>
                            {t.is_done && <Check size={13} className="text-white" />}
                          </button>
                          <span className={`text-sm flex-1 ${t.is_done ? "text-slate-400 line-through" : "text-slate-700"}`}>{t.title}</span>
                          <button onClick={() => deleteTask(g.id, t.id)} className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-500">
                            <Trash2 size={14} />
                          </button>
                        </li>
                      ))}
                    </ul>
                    <div className="flex gap-2 mt-3">
                      <input
                        value={taskDrafts[g.id] || ""}
                        onChange={(e) => setTaskDrafts((prev) => ({ ...prev, [g.id]: e.target.value }))}
                        onKeyDown={(e) => e.key === "Enter" && addTask(g.id)}
                        placeholder="Add a task and press Enter"
                        className="flex-1 border border-slate-200 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                      />
                      <button onClick={() => addTask(g.id)} className="text-xs font-semibold text-teal-600 hover:text-teal-700 px-3">Add</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
