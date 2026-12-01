import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

export default function StatCard({ label, value, delta, deltaLabel }) {
  const positive = delta >= 0;
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-5">
      <p className="text-xs font-medium text-slate-400">{label}</p>
      <p className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">{value}</p>
      {delta !== undefined && (
        <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${positive ? "text-teal-600" : "text-rose-500"}`}>
          {positive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          <span>{Math.abs(delta)}% {deltaLabel || ""}</span>
        </div>
      )}
    </div>
  );
}
