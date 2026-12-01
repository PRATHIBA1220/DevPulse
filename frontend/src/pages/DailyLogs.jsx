import React, { useEffect, useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import api from "../api/client.js";

const todayISO = () => new Date().toISOString().slice(0, 10);

export default function DailyLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    log_date: todayISO(), study_hours: "", problems_solved: "", topics_learned: "",
  });

  const load = () => {
    setLoading(true);
    api.get("/daily-logs").then(({ data }) => setLogs(data.data)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/daily-logs", {
        ...form,
        study_hours: Number(form.study_hours) || 0,
        problems_solved: Number(form.problems_solved) || 0,
      });
      setForm({ log_date: todayISO(), study_hours: "", problems_solved: "", topics_learned: "" });
      load();
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    setLogs((prev) => prev.filter((l) => l.id !== id));
    await api.delete(`/daily-logs/${id}`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6">
        <h2 className="text-sm font-semibold text-slate-900">Log today's progress</h2>
        <p className="text-xs text-slate-400 mt-1">Logging again for a date you've already logged updates that entry.</p>
        <form onSubmit={submit} className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Date</label>
            <input type="date" required value={form.log_date}
              onChange={(e) => setForm({ ...form, log_date: e.target.value })}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Study hours</label>
            <input type="number" step="0.25" min="0" max="24" value={form.study_hours}
              onChange={(e) => setForm({ ...form, study_hours: e.target.value })}
              placeholder="2.5"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Problems solved</label>
            <input type="number" min="0" value={form.problems_solved}
              onChange={(e) => setForm({ ...form, problems_solved: e.target.value })}
              placeholder="3"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Topics learned</label>
            <input value={form.topics_learned}
              onChange={(e) => setForm({ ...form, topics_learned: e.target.value })}
              placeholder="Flask blueprints"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
          </div>
          <button type="submit" disabled={saving}
            className="col-span-2 md:col-span-4 flex items-center justify-center gap-1.5 bg-teal-500 hover:bg-teal-400 text-white text-sm font-semibold rounded-lg px-4 py-2 disabled:opacity-50">
            {saving && <Loader2 size={16} className="animate-spin" />}
            Save log
          </button>
        </form>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6">
        <h2 className="text-sm font-semibold text-slate-900">History</h2>
        {loading ? (
          <p className="text-slate-400 text-sm mt-4">Loading…</p>
        ) : logs.length === 0 ? (
          <p className="text-slate-400 text-sm mt-4">No logs yet — save your first entry above.</p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {logs.map((l) => (
              <div key={l.id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-900">{l.log_date}</p>
                  <p className="text-xs text-slate-400">
                    {l.study_hours}h studied · {l.problems_solved} problems{l.topics_learned ? ` · ${l.topics_learned}` : ""}
                  </p>
                </div>
                <button onClick={() => remove(l.id)} className="p-2 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-500">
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
