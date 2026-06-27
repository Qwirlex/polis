// Server-only Gemini triage. Reuses the team's Vertex AI access via gcloud
// Application Default Credentials (no portable API key) — same GCP project as the
// other hackathon projects. Constructed in Vertex mode with project + location.

import "./net-ipv4";
import { GoogleGenAI, Type } from "@google/genai";
import { DEPARTMENTS } from "./constants";
import type { Triage, TriageRequest } from "./types";

const apiKey = process.env.GEMINI_API_KEY;
const project = process.env.GOOGLE_CLOUD_PROJECT;
const location = process.env.GEMINI_LOCATION || "global";
const model = process.env.GEMINI_MODEL || "gemini-3.5-flash";

let client: GoogleGenAI | null = null;
function getClient(): GoogleGenAI {
  if (!client) {
    if (apiKey) {
      // Gemini Developer API (Google AI Studio key) — used on the VPS / Vercel,
      // where no gcloud ADC exists. One env var, no service account.
      client = new GoogleGenAI({ apiKey });
    } else if (project) {
      // Vertex AI via gcloud Application Default Credentials — used locally,
      // same as the other hackathon projects.
      client = new GoogleGenAI({ vertexai: true, project, location });
    } else {
      throw new Error(
        "No Gemini credentials. Set GEMINI_API_KEY (AI Studio) or GOOGLE_CLOUD_PROJECT (Vertex ADC).",
      );
    }
  }
  return client;
}

const SYSTEM_INSTRUCTION = `You are Polis, the AI intake agent for a city's public-works system.
A resident reports a street-level problem with a short note and sometimes a photo.
Your job is to triage it the way a competent municipal dispatcher would:

- Identify the concrete problem category (e.g. Pothole, Illegal dumping, Broken streetlight, Fallen tree, Water leak, Graffiti, Flooding, Damaged sidewalk).
- Score severity 1-5: 1 minor cosmetic, 3 standard repair, 5 critical/danger to life or property.
- Set hazard=true only if it is an immediate safety hazard (live wire, deep pothole on a fast road, flooding, gas-like leak, blocked emergency access).
- Route to exactly one department from the allowed list.
- Produce the recipient: a realistic addressee line for that department in this jurisdiction, formatted like "Roads & Transport Department, City of San Francisco". Use the city/region given in the report location context.
- Write a concise neutral one-line summary.
- Draft a short, professional official request letter to that department: reference the issue, location context if given, requested action, and urgency. 4-7 sentences, no placeholders like [name].
- Estimate a realistic resolution window in days.

Base everything strictly on what the resident provides. If a photo is present, ground your category and severity in what is visibly shown.

Write exactly like a real municipal clerk would. Plain, direct, professional English. Never use em dashes or en dashes; use commas, periods, or separate sentences. Never use AI cliches or filler such as "I hope this message finds you well", "As an AI", "delve", "in today's world", "rest assured", "navigate", "leverage", "furthermore", or exclamation marks. No emojis. The text must read as if written by a person, with no signs of being machine generated.`;

const triageSchema = {
  type: Type.OBJECT,
  properties: {
    category: { type: Type.STRING, description: "Concrete problem category." },
    severity: { type: Type.INTEGER, description: "1 minor .. 5 critical." },
    hazard: { type: Type.BOOLEAN, description: "Immediate safety hazard." },
    department: { type: Type.STRING, enum: DEPARTMENTS as unknown as string[] },
    recipient: {
      type: Type.STRING,
      description: "Realistic addressee line for the department in this jurisdiction.",
    },
    summary: { type: Type.STRING, description: "One-line neutral summary." },
    officialLetter: {
      type: Type.STRING,
      description: "Ready-to-send official request to the department.",
    },
    etaDays: { type: Type.INTEGER, description: "Resolution window in days." },
  },
  required: [
    "category",
    "severity",
    "hazard",
    "department",
    "recipient",
    "summary",
    "officialLetter",
    "etaDays",
  ],
  propertyOrdering: [
    "category",
    "severity",
    "hazard",
    "department",
    "recipient",
    "summary",
    "officialLetter",
    "etaDays",
  ],
};

export async function triage(req: TriageRequest): Promise<Triage> {
  const ai = getClient();

  const parts: Array<Record<string, unknown>> = [];
  if (req.imageBase64) {
    parts.push({
      inlineData: {
        mimeType: req.mimeType || "image/jpeg",
        data: req.imageBase64,
      },
    });
  }
  parts.push({
    text: `Resident report:\n"""${req.text || "(no text provided)"}"""`,
  });

  const result = await ai.models.generateContent({
    model,
    contents: [{ role: "user", parts }],
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: triageSchema,
      temperature: 0.4,
    },
  });

  const raw = result.text;
  if (!raw) {
    throw new Error("Empty response from Gemini.");
  }

  const parsed = JSON.parse(raw) as Triage;
  // Clamp severity defensively so the UI ramp never breaks.
  parsed.severity = Math.min(5, Math.max(1, Math.round(parsed.severity)));
  return parsed;
}
