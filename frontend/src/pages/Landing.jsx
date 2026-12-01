import React from "react";
import { Link } from "react-router-dom";
import {
  Activity, Sparkles, Target, NotebookPen, FolderKanban, BarChart3,
  Flame, CheckCircle2, ArrowRight, Github,
} from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import useCountUp from "../hooks/useCountUp.js";

const PROBLEMS = [
  {
    title: "Progress lives in five different tools",
    body: "A Notion doc for goals, a spreadsheet for LeetCode counts, sticky notes for what you learned yesterday. None of it talks to each other, so you never see the full picture.",
  },
  {
    title: "Consistency is invisible until it breaks",
    body: "You don't notice a streak slipping until it's already gone — there's no daily nudge, no visible counter keeping you honest with yourself.",
  },
  {
    title: "Skill growth isn't tracked, it's assumed",
    body: "You know you've gotten better at Flask this year. You can't show it, chart it, or point to the day it clicked, because nothing recorded the journey.",
  },
];

const FEATURES = [
  { icon: Activity, title: "Auth that's actually secure", body: "JWT access + refresh tokens, bcrypt hashing, and Redis-backed token revocation on logout." },
  { icon: Sparkles, title: "Skill tracking", body: "Add every skill you're building, set a level, and drag progress forward as you improve." },
  { icon: Target, title: "Goals & tasks", body: "Break a goal into tasks, track status, and watch it move from pending to complete." },
  { icon: NotebookPen, title: "Daily logs", body: "One entry a day: hours studied, problems solved, what you learned. That's the whole habit." },
  { icon: FolderKanban, title: "Project tracker", body: "Link your GitHub repos, track completion percentage, keep a real record of what you shipped." },
  { icon: BarChart3, title: "Real analytics", body: "Every chart on your dashboard is computed live from your own data — nothing here is a placeholder." },
];

const STEPS = [
  { n: "1", title: "Create your account", body: "Register with an email and password — that's the entire setup." },
  { n: "2", title: "Log a little, daily", body: "Add skills you're working on and log study hours as you go. Thirty seconds a day." },
  { n: "3", title: "Watch the pattern form", body: "Your dashboard turns those entries into streaks, trends, and a breakdown of where your time actually goes." },
];

const STACK = ["Python", "Flask", "SQLAlchemy", "PostgreSQL", "JWT", "Redis", "Celery", "Docker", "React", "Tailwind"];

function MiniDashboardPreview() {
  const bars = [40, 65, 30, 80, 55, 90, 45];
  const streak = Math.round(useCountUp(7));
  const hours = useCountUp(14.5).toFixed(1);
  const solved = Math.round(useCountUp(38));

  return (
    <div className="rounded-2xl border border-white/10 bg-ink-900 p-5 shadow-2xl animate-float">
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-400/70" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400/70" />
          <span className="w-2.5 h-2.5 rounded-full bg-teal-400/70" />
        </div>
        <span className="flex items-center gap-1.5 text-[11px] text-slate-500">
          <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
          Dashboard — live data
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-4">
        {[["Streak", `${streak} days`, Flame], ["Study hrs", hours, Activity], ["Solved", solved, CheckCircle2]].map(([label, val, Icon]) => (
          <div key={label} className="bg-ink-800 rounded-xl p-3">
            <Icon size={14} className="text-teal-400 mb-1.5" />
            <p className="text-white text-sm font-bold tabular-nums">{val}</p>
            <p className="text-[10px] text-slate-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="bg-ink-800 rounded-xl p-4">
        <p className="text-[11px] text-slate-500 mb-3">Study hours, last 7 days</p>
        <div className="flex items-end gap-2 h-20">
          {bars.map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t-md bg-gradient-to-t from-teal-600 to-teal-400 animate-bar-grow"
              style={{ height: `${h}%`, animationDelay: `${i * 80}ms` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Landing() {
  return (
    <div className="bg-ink-950">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-40 pb-24 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(20,184,166,0.12),_transparent_60%)]" />
        <div className="absolute -top-20 -left-20 w-96 h-96 rounded-full bg-teal-500/10 blur-3xl animate-blob" />
        <div className="absolute top-40 -right-20 w-80 h-80 rounded-full bg-teal-400/10 blur-3xl animate-blob" style={{ animationDelay: "3s" }} />
        <div className="max-w-6xl mx-auto relative grid lg:grid-cols-2 gap-14 items-center">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-400 bg-teal-500/10 border border-teal-500/20 rounded-full px-3 py-1">
              Built for developers who learn in public, alone
            </span>
            <h1 className="mt-5 text-4xl sm:text-5xl font-bold text-white leading-tight tracking-tight">
              Your learning has no dashboard. It should.
            </h1>
            <p className="mt-5 text-slate-400 text-base leading-relaxed max-w-lg">
              DevPulse is one place to log your study hours, track skills as they grow,
              break goals into tasks, and see your real progress — not a guess, an actual
              chart built from what you did.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/register" className="flex items-center gap-2 bg-teal-500 hover:bg-teal-400 text-ink-950 font-semibold text-sm rounded-lg px-5 py-3 transition-colors">
                Start tracking free <ArrowRight size={16} />
              </Link>
              <a href="#how-it-works" className="text-sm font-medium text-slate-300 hover:text-white">
                See how it works
              </a>
            </div>
            <p className="mt-6 text-xs text-slate-500">No credit card. Your data, your database.</p>
          </div>
          <div className="animate-fade-up" style={{ animationDelay: "150ms" }}>
            <MiniDashboardPreview />
          </div>
        </div>
      </section>

      {/* Problem */}
      <section id="problem" className="py-24 px-6 border-t border-white/5">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-white max-w-xl">
            Why most developers quietly lose track of their own growth
          </h2>
          <div className="mt-12 grid md:grid-cols-3 gap-8">
            {PROBLEMS.map((p) => (
              <div key={p.title}>
                <h3 className="text-white font-semibold text-sm">{p.title}</h3>
                <p className="mt-2 text-slate-400 text-sm leading-relaxed">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6 border-t border-white/5">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-white max-w-xl">
            Everything you need to see your own progress
          </h2>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, body }) => (
              <div key={title} className="bg-ink-900 border border-white/5 rounded-2xl p-6">
                <div className="w-9 h-9 rounded-lg bg-teal-500/15 flex items-center justify-center mb-4">
                  <Icon size={18} className="text-teal-400" />
                </div>
                <h3 className="text-white font-semibold text-sm">{title}</h3>
                <p className="mt-2 text-slate-400 text-sm leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24 px-6 border-t border-white/5">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-white max-w-xl">
            Three small habits, one honest picture
          </h2>
          <div className="mt-12 grid md:grid-cols-3 gap-8">
            {STEPS.map((s) => (
              <div key={s.n} className="relative pl-12">
                <span className="absolute left-0 top-0 text-2xl font-bold text-teal-500/40">{s.n}</span>
                <h3 className="text-white font-semibold text-sm">{s.title}</h3>
                <p className="mt-2 text-slate-400 text-sm leading-relaxed">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech stack */}
      <section id="stack" className="py-24 px-6 border-t border-white/5">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Built on a real production stack</h2>
          <p className="mt-3 text-slate-400 text-sm max-w-md mx-auto">
            No mock data, no in-memory arrays — every number on your dashboard is a query against Postgres, cached in Redis.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {STACK.map((t) => (
              <span key={t} className="text-xs font-medium text-slate-300 border border-white/10 rounded-full px-4 py-2">{t}</span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 border-t border-white/5">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Track today. Improve tomorrow.</h2>
          <p className="mt-3 text-slate-400 text-sm">Build your best version, one logged day at a time.</p>
          <Link to="/register" className="inline-flex items-center gap-2 mt-8 bg-teal-500 hover:bg-teal-400 text-ink-950 font-semibold text-sm rounded-lg px-6 py-3 transition-colors">
            Create your free account <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Activity size={16} className="text-teal-400" />
            <span className="text-sm text-slate-400">DevPulse</span>
          </div>
          <a href="https://github.com" className="text-slate-500 hover:text-slate-300" target="_blank" rel="noreferrer">
            <Github size={18} />
          </a>
        </div>
      </footer>
    </div>
  );
}
