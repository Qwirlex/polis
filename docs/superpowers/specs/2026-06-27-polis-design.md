# Polis — AI Civic Nervous System

**Hackathon:** FutureHacks (Devpost) — theme "Build the city of tomorrow."
**Deadline:** 2026-06-28 20:00 EDT. Deliverables: 2-3 min video, public GitHub repo, deploy link (if possible).
**Judging:** innovation/creativity, theme adherence, real-world impact, presentation, UX.

## One-liner

Polis is the civic nervous system of the future city: a citizen reports a street problem
(photo + a few words), and an AI agent triages it — classifies the issue, scores severity,
routes it to the right municipal department, and auto-drafts the official request — then plots
it on a live city map. Not a complaint form; an agent that does the city's intake work.

## Hero flow (this is the demo)

1. **Intake** — citizen submits a photo (pothole, trash, broken light, flooding...) + short text.
2. **AI triage** (server route → Gemini Vertex, structured JSON output):
   - `category`, `severity` (1-5), `hazard` (bool), `department`, `summary`, `officialLetter`.
3. **Map** — Leaflet + OpenStreetMap tiles (zero API keys). Pin colored by severity.
4. **Detail** — card shows what the AI understood + the auto-generated official request +
   a "Send to <Department>" button (mocked send).
5. **Seed** — 4-5 pre-existing reports so the city looks alive on camera.

## Stack

| Layer | Choice | Why |
|-------|--------|-----|
| Front | Next.js 16 (App Router) + TS + Tailwind | fast, Vercel-native |
| AI | `@google/genai` in **Vertex** mode, model `gemini-3.5-flash` | reuses team's gcloud ADC; vision + structured output |
| Map | Leaflet + react-leaflet + OSM tiles | no API key, no quota |
| State | client-side React context + seed array | no DB — demo is bulletproof |
| Deploy | Vercel (local for the video; live as bonus) | deploy is "if possible" |

## AI access

No portable API key exists. Team projects (Solvent, Aegis, Moonshot) call Gemini via
**Vertex AI + gcloud Application Default Credentials**, GCP project
`project-2e209fc7-df34-4bcc-925`, location `global`. Polis reuses the same: locally ADC works
with zero new setup. The Gemini client is constructed with `vertexai: true, project, location`.
For a Vercel deploy a service-account key would be needed (deferred — record the video on
localhost first).

## Components

- `lib/types.ts` — `Report`, `Triage` interfaces.
- `lib/gemini.ts` — server-only Gemini client + `triage(text, image?)` returning validated JSON.
- `lib/seed.ts` — seed reports (pre-triaged) near a demo city center.
- `app/api/triage/route.ts` — POST `{text, imageBase64?, mimeType?}` → `Triage`.
- `lib/store.tsx` — React context holding the report list; `addReport`.
- `components/MapView.tsx` — Leaflet map (dynamic import, `ssr:false`), severity-colored pins.
- `components/ReportForm.tsx` — text + photo upload, fires triage, drops pin.
- `components/ReportDetail.tsx` — AI result + official letter + mocked send.
- `components/Header.tsx` — brand bar.
- `app/page.tsx` — composes form + map + list + detail.

## Cut (YAGNI)

No database, no auth, no real municipal API, no accounts. All state in the browser session.
Enough for the video and judging.

## Risks

- Vertex model name / location must match the live team config (`gemini-3.5-flash`, `global`).
- `react-leaflet` is client-only — must dynamic-import with `ssr:false` or build breaks.
- Vercel + Vertex ADC needs a service-account key; treated as bonus, not a blocker.
