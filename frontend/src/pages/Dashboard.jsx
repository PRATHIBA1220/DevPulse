import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid, PieChart, Pie, Cell } from "recharts";
import { Sparkles, NotebookPen } from "lucide-react";
import StatCard from "../components/StatCard.jsx";
import api from "../api/client.js";

const ACTIVITY_ICON = { skill: Sparkles, log: NotebookPen };

function timeAgo(iso) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    api.get("/analytics/overview")
      .then(({ data }) => setData(data.data))
      .catch(() => setErr("Couldn't load analytics — try refreshing."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-slate-400 text-sm">Loading your dashboard…</p>;
  }
  if (err) {
    return <p className="text-rose-500 text-sm">{err}</p>;
  }

  const noData = data.total_skills === 0 && data.study_hours_chart.every((d) => d.hours === 0);

  return (
    <div className="space-y-6">
      {noData && (
        <div className="bg-teal-50 border border-teal-100 rounded-2xl p-5 flex items-center justify-between flex-wrap gap-3">
          <p className="text-sm text-teal-800">
            Nothing tracked yet — add a skill or log today's study time to see real charts here.
          </p>
          <div className="flex gap-2">
            <Link to="/skills" className="text-xs font-semibold bg-white border border-teal-200 text-teal-700 rounded-lg px-3 py-1.5 hover:bg-teal-100">Add a skill</Link>
            <Link to="/daily-logs" className="text-xs font-semibold bg-teal-600 text-white rounded-lg px-3 py-1.5 hover:bg-teal-500">Log today</Link>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
        <StatCard label="Weekly Study Hours" value={`${data.weekly_study_hours.value} hrs`} delta={data.weekly_study_hours.delta_pct} deltaLabel="vs last week" />
        <StatCard label="Problems Solved" value={data.problems_solved.value} delta={data.problems_solved.delta_pct} deltaLabel="vs last week" />
        <StatCard label="Current Streak" value={`${data.current_streak_days} day${data.current_streak_days === 1 ? "" : "s"}`} />
        <StatCard label="Skills Tracked" value={data.total_skills} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-card p-6">
          <h3 className="text-sm font-semibold text-slate-900">Study Hours (Last 7 Days)</h3>
          <div className="h-64 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.study_hours_chart}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF2F6" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#94A3B8" }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#94A3B8" }} width={24} />
                <Tooltip cursor={{ fill: "#F0FDFA" }} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Bar dataKey="hours" fill="#14B8A6" radius={[6, 6, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6">
          <h3 className="text-sm font-semibold text-slate-900">Skills Breakdown</h3>
          <div className="h-44 mt-2 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.skills_breakdown} dataKey="value" innerRadius={50} outerRadius={72} paddingAngle={3}>
                  {data.skills_breakdown.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xl font-bold text-slate-900">{data.total_skills}</span>
              <span className="text-[11px] text-slate-400">Total</span>
            </div>
          </div>
          <ul className="mt-3 space-y-1.5">
            {data.skills_breakdown.map((s) => (
              <li key={s.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-500">
                  <span className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                  {s.name}
                </span>
                <span className="font-medium text-slate-700">{s.value}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6">
        <h3 className="text-sm font-semibold text-slate-900">Recent Activity</h3>
        {data.recent_activity.length === 0 ? (
          <p className="text-slate-400 text-sm mt-4">No activity yet.</p>
        ) : (
          <ul className="mt-4 space-y-4">
            {data.recent_activity.map((a, i) => {
              const Icon = ACTIVITY_ICON[a.type] || Sparkles;
              return (
                <li key={i} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-teal-50 flex items-center justify-center shrink-0">
                    <Icon size={16} className="text-teal-600" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-700">{a.text}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{timeAgo(a.at)}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
