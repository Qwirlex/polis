"use client";

import { useState } from "react";
import { usePolis } from "@/lib/store";
import { severityColor, severityLabel } from "@/lib/constants";

export default function ReportDetail() {
  const { reports, selectedId, select, dispatchReport } = usePolis();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toEmail, setToEmail] = useState("");
  const report = reports.find((r) => r.id === selectedId);
  if (!report) return null;

  const color = severityColor(report.severity);

  async function dispatch() {
    if (!report) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/dispatch", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...report, to: toEmail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Dispatch failed.");
      dispatchReport(report.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Dispatch failed.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="px-5 py-4">
      <button
        onClick={() => select(null)}
        className="text-xs text-slate-400 hover:text-slate-200 mb-3"
      >
        ← Back to reports
      </button>

      {report.imageDataUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={report.imageDataUrl}
          alt={report.category}
          className="w-full h-36 object-cover rounded-lg border border-white/10 mb-3"
        />
      )}

      <div className="flex items-center gap-2 flex-wrap">
        <span
          className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-[#0b1020]"
          style={{ background: color }}
        >
          {severityLabel(report.severity)} · S{report.severity}
        </span>
        {report.hazard && (
          <span className="rounded-full bg-red-500/20 text-red-300 px-2.5 py-0.5 text-[11px] font-bold">
            ⚠ HAZARD
          </span>
        )}
        <span className="text-[11px] text-slate-500">{report.createdAtLabel}</span>
      </div>

      <h2 className="mt-2 text-lg font-bold text-white">{report.category}</h2>
      <p className="mt-1 text-sm text-slate-300">{report.summary}</p>

      <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-lg bg-white/5 px-3 py-2">
          <dt className="text-slate-500">Routed to</dt>
          <dd className="text-slate-100 font-medium">{report.department}</dd>
        </div>
        <div className="rounded-lg bg-white/5 px-3 py-2">
          <dt className="text-slate-500">Est. resolution</dt>
          <dd className="text-slate-100 font-medium">{report.etaDays} days</dd>
        </div>
      </dl>

      <div className="mt-3">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1">
          Citizen report
        </p>
        <p className="text-sm text-slate-300 italic">
          “{report.text || "(photo only)"}”
        </p>
      </div>

      <div className="mt-3">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1">
          Auto-drafted official request
        </p>
        <div className="rounded-lg border border-white/10 bg-black/30 p-3 text-[13px] leading-relaxed text-slate-200 whitespace-pre-wrap">
          {report.recipient && (
            <span className="block mb-2 text-slate-400">
              To: {report.recipient}
            </span>
          )}
          {report.officialLetter}
        </div>
      </div>

      <div className="mt-3">
        <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1">
          Send official request to
        </label>
        <input
          type="email"
          value={toEmail}
          onChange={(e) => setToEmail(e.target.value)}
          placeholder="department inbox (or your email to test)"
          className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-400/60"
        />
      </div>

      <button
        onClick={dispatch}
        disabled={report.dispatched || sending}
        className="mt-2 w-full rounded-lg bg-gradient-to-r from-indigo-500 to-cyan-500 px-4 py-2.5 text-sm font-semibold text-[#0b1020] hover:opacity-90 disabled:opacity-60"
      >
        {report.dispatched
          ? `✓ Official request emailed`
          : sending
            ? "Sending email"
            : `Dispatch official request`}
      </button>
      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
    </div>
  );
}
