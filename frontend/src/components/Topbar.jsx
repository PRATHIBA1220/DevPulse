import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { Bell, ChevronLeft, LogOut, Settings, User } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function Topbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const menuRef = useRef(null);

  const initial = (user?.name || "?").charAt(0).toUpperCase();
  const showBack = location.pathname !== "/app";

  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
        setConfirming(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const handleLogout = async () => {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    setMenuOpen(false);
    setConfirming(false);
    await logout();
    navigate("/");
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 lg:px-8 sticky top-0 z-10">
      <div className="flex items-center gap-4 min-w-0">
        {showBack && (
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 border border-slate-200 rounded-lg px-2.5 py-1.5 hover:bg-slate-50 transition-colors shrink-0"
          >
            <ChevronLeft size={14} /> Back
          </button>
        )}
        <div className="min-w-0">
          <h1 className="text-sm font-semibold text-slate-900 truncate">
            Hi, {user?.name?.split(" ")[0] || "Developer"} 👋
          </h1>
          <p className="text-xs text-slate-400">Keep pushing your limits.</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative p-2 rounded-lg hover:bg-slate-100 text-slate-500">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-teal-500" />
        </button>

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="w-9 h-9 rounded-full bg-ink-900 text-white text-sm font-semibold flex items-center justify-center hover:opacity-90"
          >
            {initial}
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 animate-[fadeIn_0.12s_ease-out]">
              <div className="px-3.5 py-2.5 border-b border-slate-100">
                <p className="text-sm font-medium text-slate-900 truncate">{user?.name}</p>
                <p className="text-xs text-slate-400 truncate">{user?.email}</p>
              </div>
              <Link
                to="/app/settings"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 px-3.5 py-2 text-sm text-slate-600 hover:bg-slate-50"
              >
                <Settings size={15} /> Settings
              </Link>
              <button
                onClick={handleLogout}
                className={`w-full flex items-center gap-2 px-3.5 py-2 text-sm text-left transition-colors ${
                  confirming ? "text-white bg-rose-500 hover:bg-rose-600" : "text-rose-500 hover:bg-rose-50"
                }`}
              >
                <LogOut size={15} /> {confirming ? "Click again to confirm" : "Log out"}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
