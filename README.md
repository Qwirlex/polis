# Polis

**The AI civic nervous system for the city of tomorrow.**

Live: https://poliscan.xyz

Polis turns a resident's street complaint into action. Someone reports a problem with a few words and a photo. An AI agent reads it, scores how serious it is, routes it to the correct city department, writes the official request, and plots it on a live city map. It is not a complaint form. It is an agent that does the city's intake work.

## What it does

A resident submits a street problem (pothole, broken streetlight, illegal dumping, fallen tree, water leak, flooding, graffiti). For each report the agent:

1. **Classifies** the issue into a concrete category.
2. **Scores severity** from 1 to 5 and flags immediate safety hazards.
3. **Routes** it to exactly one city department.
4. **Names the recipient**, a realistic department addressee for the jurisdiction.
5. **Drafts the official request**, a short professional letter ready to send.
6. **Maps it**, dropping a severity colored pin on the live city map.

The drafted request can then be dispatched as a real email to the department inbox, so the loop from citizen signal to city action is complete.

## How it works

- The browser collects the report (text plus an optional photo) and posts it to `POST /api/triage`.
- A server route calls **Google Gemini** with a strict JSON schema, grounding category and severity in the photo when one is attached.
- The validated result becomes a report on the map, held in client state with a few seeded reports so the city looks alive.
- `POST /api/dispatch` sends the drafted letter to the chosen address through **Resend**.

## Built with

- **Next.js 16** (App Router) and **React 19**, **TypeScript**, **Tailwind CSS 4**
- **Google Gemini** via the `@google/genai` SDK in Vertex AI mode, with structured (JSON schema) output and vision
- **Leaflet** with OpenStreetMap / CARTO dark tiles for the map (no API key)
- **Resend** for real email dispatch
- Deployed on a **VPS** behind **nginx** with **pm2** and **Let's Encrypt** TLS

## Run locally

```bash
npm install
# Gemini access (one of):
#   GEMINI_API_KEY=...                      # Google AI Studio key, or
#   GOOGLE_CLOUD_PROJECT=...                # Vertex AI via gcloud ADC
# Optional email dispatch:
#   RESEND_API_KEY=...  DISPATCH_TO=you@example.com
npm run dev
```

Open http://localhost:3000.

## Environment

| Variable | Purpose |
|----------|---------|
| `GEMINI_API_KEY` | Google AI Studio key (Developer API mode) |
| `GOOGLE_CLOUD_PROJECT` | GCP project for Vertex AI (ADC mode) |
| `GEMINI_LOCATION` | Vertex location, default `global` |
| `GEMINI_MODEL` | Model id, default `gemini-3.5-flash` |
| `RESEND_API_KEY` | Resend key for email dispatch |
| `DISPATCH_FROM` | Sender, default `onboarding@resend.dev` |
| `DISPATCH_TO` | Default department inbox |

## Project structure

```
app/            routes and API handlers (/api/triage, /api/dispatch)
components/      Header, ReportForm, MapView, ReportList, ReportDetail
lib/            gemini.ts, email.ts, types, constants, seed, store, net-ipv4
instrumentation.ts   pins outbound networking to IPv4 at server startup
```

Built for the FutureHacks hackathon, theme "build the city of tomorrow."
