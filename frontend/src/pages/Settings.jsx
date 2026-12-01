import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, Check, AlertTriangle } from "lucide-react";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-400 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

const inputClass = "w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500";

export default function Settings() {
  const { user, setUserOverride, logout } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState({ name: user?.name || "", email: user?.email || "" });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null);

  const [pw, setPw] = useState({ current_password: "", new_password: "" });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState(null);

  const [deleteStep, setDeleteStep] = useState(0);
  const [deleting, setDeleting] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMsg(null);
    try {
      const { data } = await api.put("/auth/me", profile);
      setUserOverride(data.data);
      setProfileMsg({ type: "ok", text: "Profile updated." });
    } catch (err) {
      setProfileMsg({ type: "err", text: err.response?.data?.message || "Could not update profile." });
    } finally {
      setProfileSaving(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setPwSaving(true);
    setPwMsg(null);
    try {
      await api.put("/auth/me/password", pw);
      setPw({ current_password: "", new_password: "" });
      setPwMsg({ type: "ok", text: "Password changed." });
    } catch (err) {
      setPwMsg({ type: "err", text: err.response?.data?.message || "Could not change password." });
    } finally {
      setPwSaving(false);
    }
  };

  const deleteAccount = async () => {
    if (deleteStep === 0) {
      setDeleteStep(1);
      return;
    }
    setDeleting(true);
    try {
      await api.delete("/auth/me");
      await logout();
      navigate("/");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6">
        <h2 className="text-sm font-semibold text-slate-900">Profile</h2>
        <p className="text-xs text-slate-400 mt-1">Your name and email as shown across DevPulse.</p>
        <form onSubmit={saveProfile} className="mt-4 space-y-4">
          <Field label="Name">
            <input required value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Email">
            <input type="email" required value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} className={inputClass} />
          </Field>
          <div className="flex items-center gap-3">
            <button type="submit" disabled={profileSaving}
              className="flex items-center gap-1.5 bg-teal-500 hover:bg-teal-400 text-white text-sm font-semibold rounded-lg px-4 py-2 disabled:opacity-50">
              {profileSaving && <Loader2 size={16} className="animate-spin" />}
              Save changes
            </button>
            {profileMsg && (
              <span className={`flex items-center gap-1 text-xs font-medium ${profileMsg.type === "ok" ? "text-teal-600" : "text-rose-500"}`}>
                {profileMsg.type === "ok" && <Check size={14} />} {profileMsg.text}
              </span>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6">
        <h2 className="text-sm font-semibold text-slate-900">Password</h2>
        <p className="text-xs text-slate-400 mt-1">Choose a password with at least 8 characters.</p>
        <form onSubmit={savePassword} className="mt-4 space-y-4">
          <Field label="Current password">
            <input type="password" required value={pw.current_password}
              onChange={(e) => setPw({ ...pw, current_password: e.target.value })} className={inputClass} />
          </Field>
          <Field label="New password">
            <input type="password" required minLength={8} value={pw.new_password}
              onChange={(e) => setPw({ ...pw, new_password: e.target.value })} className={inputClass} />
          </Field>
          <div className="flex items-center gap-3">
            <button type="submit" disabled={pwSaving}
              className="flex items-center gap-1.5 bg-teal-500 hover:bg-teal-400 text-white text-sm font-semibold rounded-lg px-4 py-2 disabled:opacity-50">
              {pwSaving && <Loader2 size={16} className="animate-spin" />}
              Update password
            </button>
            {pwMsg && (
              <span className={`flex items-center gap-1 text-xs font-medium ${pwMsg.type === "ok" ? "text-teal-600" : "text-rose-500"}`}>
                {pwMsg.type === "ok" && <Check size={14} />} {pwMsg.text}
              </span>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white rounded-2xl border border-rose-200 shadow-card p-6">
        <h2 className="text-sm font-semibold text-rose-600 flex items-center gap-1.5"><AlertTriangle size={16} /> Danger zone</h2>
        <p className="text-xs text-slate-400 mt-1">
          Permanently deletes your account and every skill, goal, project, and daily log you've recorded. This can't be undone.
        </p>
        <button
          onClick={deleteAccount}
          disabled={deleting}
          className={`mt-4 flex items-center gap-1.5 text-sm font-semibold rounded-lg px-4 py-2 transition-colors disabled:opacity-50 ${
            deleteStep === 1 ? "bg-rose-600 text-white hover:bg-rose-700" : "bg-rose-50 text-rose-600 hover:bg-rose-100"
          }`}
        >
          {deleting && <Loader2 size={16} className="animate-spin" />}
          {deleteStep === 1 ? "Click again to permanently delete" : "Delete account"}
        </button>
      </div>
    </div>
  );
}
