import React from "react";
import { NavLink } from "react-router-dom";
import { LayoutDashboard, Sparkles, Target, NotebookPen, FolderKanban, BarChart3, Settings, Activity } from "lucide-react";

const links = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/app/skills", label: "Skills", icon: Sparkles },
  { to: "/app/goals", label: "Goals", icon: Target },
  { to: "/app/daily-logs", label: "Daily Logs", icon: NotebookPen },
  { to: "/app/projects", label: "Projects", icon: FolderKanban },
  { to: "/app/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="w-64 shrink-0 bg-ink-950 text-slate-300 flex-col hidden lg:flex">
      <div className="h-16 flex items-center gap-2 px-6 border-b border-white/5">
        <div className="w-8 h-8 rounded-lg bg-teal-500/15 flex items-center justify-center">
          <Activity size={18} className="text-teal-400" strokeWidth={2.5} />
        </div>
        <span className="text-white font-semibold tracking-tight">DevPulse</span>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-teal-500/10 text-teal-400"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 mx-3 mb-4 rounded-xl bg-gradient-to-br from-teal-500/10 to-transparent border border-teal-500/10">
        <p className="text-xs text-slate-300 leading-relaxed">
          Track today. Improve tomorrow. Build your best version every day.
        </p>
      </div>
    </aside>
  );
}
