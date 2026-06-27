"use client";

import { usePolis } from "@/lib/store";
import { severityColor, severityLabel } from "@/lib/constants";

export default function ReportList() {
  const { reports, select } = usePolis();

  return (
    <div className="px-5 py-4">
      <div className="flex items-center justify-between mb-2">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          Live reports
        </p>
        <span className="text-[11px] text-slate-500">{reports.length} on map</span>
      </div>
      <ul className="space-y-2">
        {reports.map((r) => (
          <li key={r.id}>
            <button
              onClick={() => select(r.id)}
              className="w-full text-left rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 hover:border-indigo-400/50 transition-colors"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ background: severityColor(r.severity) }}
                />
                <span className="text-sm font-medium text-slate-100 truncate">
                  {r.category}
                </span>
                {r.hazard && (
                  <span className="ml-auto text-[10px] font-bold text-red-300">
                    ⚠
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-slate-400 truncate">
                {r.department} · {severityLabel(r.severity)}
              </p>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
