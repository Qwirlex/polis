"use client";

import { useRef, useState } from "react";
import { usePolis } from "@/lib/store";
import { CITY, jitterNearCity } from "@/lib/constants";
import type { Report, Triage } from "@/lib/types";

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ReportForm() {
  const { addReport, pending } = usePolis();
  const [text, setText] = useState("");
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>("image/jpeg");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setMimeType(file.type || "image/jpeg");
    setImageDataUrl(await fileToDataUrl(file));
  }

  function clearImage() {
    setImageDataUrl(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function submit() {
    if (!text.trim() && !imageDataUrl) {
      setError("Add a description or a photo.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const imageBase64 = imageDataUrl ? imageDataUrl.split(",")[1] : undefined;
      const res = await fetch("/api/triage", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text, imageBase64, mimeType }),
      });
      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error(e.error || `Triage failed (${res.status}).`);
      }
      const triage = (await res.json()) as Triage;
      const point = pending ?? jitterNearCity(Date.now());
      const report: Report = {
        ...triage,
        id:
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `r-${Date.now()}`,
        text: text.trim(),
        imageDataUrl: imageDataUrl ?? undefined,
        lat: point.lat,
        lng: point.lng,
        createdAtLabel: "just now",
        dispatched: false,
      };
      addReport(report);
      setText("");
      clearImage();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="px-5 py-4 border-b border-white/10">
      <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
        New report
      </label>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Describe the problem. For example: 'Deep pothole on the corner, cars are swerving.'"
        rows={3}
        className="w-full resize-none rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-400/60"
      />

      {imageDataUrl ? (
        <div className="mt-2 relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageDataUrl}
            alt="report"
            className="w-full h-32 object-cover rounded-lg border border-white/10"
          />
          <button
            onClick={clearImage}
            className="absolute top-1.5 right-1.5 rounded-md bg-black/70 px-2 py-0.5 text-xs text-white hover:bg-black"
          >
            remove
          </button>
        </div>
      ) : (
        <button
          onClick={() => fileRef.current?.click()}
          className="mt-2 w-full rounded-lg border border-dashed border-white/15 px-3 py-2 text-xs text-slate-400 hover:border-indigo-400/50 hover:text-slate-200"
        >
          + Attach a photo (lets the agent see the issue)
        </button>
      )}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        onChange={onPickFile}
        className="hidden"
      />

      <p className="mt-2 text-[11px] text-slate-500">
        {pending
          ? `📍 Location set (${pending.lat.toFixed(4)}, ${pending.lng.toFixed(4)})`
          : `Tip: click the map to set a location, or we'll place it near ${CITY.name}.`}
      </p>

      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}

      <button
        onClick={submit}
        disabled={busy}
        className="mt-3 w-full rounded-lg bg-gradient-to-r from-indigo-500 to-cyan-500 px-4 py-2.5 text-sm font-semibold text-[#0b1020] hover:opacity-90 disabled:opacity-50"
      >
        {busy ? "Agent triaging" : "Triage with AI agent"}
      </button>
    </div>
  );
}
