import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Activity, Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const NAV = [
  { href: "#problem", label: "Why DevPulse" },
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#stack", label: "Tech stack" },
];

export default function Navbar() {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors ${
        scrolled ? "bg-ink-950/90 backdrop-blur border-b border-white/5" : "bg-transparent"
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-teal-500/15 flex items-center justify-center">
            <Activity size={18} className="text-teal-400" strokeWidth={2.5} />
          </div>
          <span className="text-white font-semibold tracking-tight">DevPulse</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="text-sm text-slate-300 hover:text-white transition-colors">
              {n.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <Link to="/app" className="text-sm font-semibold bg-teal-500 hover:bg-teal-400 text-ink-950 rounded-lg px-4 py-2 transition-colors">
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="text-sm text-slate-300 hover:text-white">Log in</Link>
              <Link to="/register" className="text-sm font-semibold bg-teal-500 hover:bg-teal-400 text-ink-950 rounded-lg px-4 py-2 transition-colors">
                Get started free
              </Link>
            </>
          )}
        </div>

        <button className="md:hidden text-slate-300" onClick={() => setOpen((o) => !o)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-ink-950 border-t border-white/5 px-6 py-4 space-y-3">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="block text-sm text-slate-300">
              {n.label}
            </a>
          ))}
          <div className="pt-3 border-t border-white/5 flex flex-col gap-2">
            {user ? (
              <Link to="/app" className="text-sm font-semibold bg-teal-500 text-ink-950 rounded-lg px-4 py-2 text-center">Go to Dashboard</Link>
            ) : (
              <>
                <Link to="/login" className="text-sm text-slate-300">Log in</Link>
                <Link to="/register" className="text-sm font-semibold bg-teal-500 text-ink-950 rounded-lg px-4 py-2 text-center">Get started free</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
