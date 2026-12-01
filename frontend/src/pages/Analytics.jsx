import React, { useEffect, useState } from "react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { Flame, Clock, CheckCircle2, CalendarDays } from "lucide-react";
import api from "../api/client.js";

function StatBlock({ icon: Icon, label, value }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-5">
      <div className="flex items-center gap-2 text-slate-400">
        <Icon size={15} />
        <p className="text-xs font-medium">{label}</p>
      </div>
      <p className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">{value}</p>
    </div>
  );
}

function StatusDonut({ title, data }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6">
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      {total === 0 ? (
        <p className="text-slate-400 text-sm mt-8 text-center">Nothing here yet.</p>
      ) : (
        <>
          <div className="h-40 mt-2 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data} dataKey="value" innerRadius={44} outerRadius={64} paddingAngle={3}>
                  {data.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-lg font-bold text-slate-900">{total}</span>
            </div>
          </div>
          <ul className="mt-2 space-y-1">
            {data.map((d) => (
              <li key={d.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-500">
                  <span className="w-2 h-2 rounded-full" style={{ background: d.color }} /> {d.name}
                </span>
                <span className="font-medium text-slate-700">{d.value}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/analytics/detailed").then(({ data }) => setData(data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-slate-400 text-sm">Crunching your numbers…</p>;
  if (!data) return <p className="text-rose-500 text-sm">Couldn't load analytics.</p>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatBlock icon={Clock} label="Total hours logged" value={`${data.totals.total_hours_all_time}h`} />
        <StatBlock icon={CheckCircle2} label="Problems solved" value={data.totals.total_problems_all_time} />
        <StatBlock icon={Flame} label="Longest streak" value={`${data.totals.longest_streak}d`} />
        <StatBlock icon={CalendarDays} label="Active days" value={data.totals.active_days} />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6">
        <h3 className="text-sm font-semibold text-slate-900">Study hours &amp; problems — last 30 days</h3>
        <div className="h-72 mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.trend_30d}>
              <defs>
                <linearGradient id="hoursFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#14B8A6" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#14B8A6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF2F6" />
              <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} tickLine={false} axisLine={false}
                tick={{ fontSize: 11, fill: "#94A3B8" }} interval={4} />
              <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#94A3B8" }} width={24} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Area type="monotone" dataKey="hours" name="Study hours" stroke="#0D9488" strokeWidth={2} fill="url(#hoursFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {data.monthly.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6">
          <h3 className="text-sm font-semibold text-slate-900">Monthly totals</h3>
          <div className="h-64 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthly}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF2F6" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#94A3B8" }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#94A3B8" }} width={24} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="hours" name="Hours" fill="#14B8A6" radius={[6, 6, 0, 0]} maxBarSize={32} />
                <Bar dataKey="problems" name="Problems" fill="#5EEAD4" radius={[6, 6, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <StatusDonut title="Goals by status" data={data.goal_status} />
        <StatusDonut title="Projects by status" data={data.project_status} />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6">
        <h3 className="text-sm font-semibold text-slate-900">Skill progress</h3>
        {data.skill_progress.length === 0 ? (
          <p className="text-slate-400 text-sm mt-4">Add a skill to see progress here.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {data.skill_progress.map((s) => (
              <div key={s.name}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700">{s.name}</span>
                  <span className="text-slate-400 capitalize">{s.level} · {s.progress}%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-teal-500 rounded-full" style={{ width: `${s.progress}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
