import type { Department } from "./constants";

// What the AI agent extracts from a citizen report.
export interface Triage {
  category: string; // e.g. "Pothole", "Illegal dumping", "Broken streetlight"
  severity: number; // 1 (minor) .. 5 (critical)
  hazard: boolean; // immediate public-safety hazard
  department: Department; // where the agent routes it
  recipient: string; // realistic addressee line, e.g. "Roads & Transport Department, City of San Francisco"
  summary: string; // one-line neutral summary of the issue
  officialLetter: string; // ready-to-send official request to the department
  etaDays: number; // suggested resolution window in days
}

// A triaged report living on the map.
export interface Report extends Triage {
  id: string;
  text: string; // the citizen's own words
  imageDataUrl?: string; // photo preview (client-side only)
  lat: number;
  lng: number;
  createdAtLabel: string; // human label, e.g. "just now"
  dispatched: boolean; // has the official request been dispatched
}

// Request/response shape for POST /api/triage.
export interface TriageRequest {
  text: string;
  imageBase64?: string;
  mimeType?: string;
}
