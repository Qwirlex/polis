// Shared constants used by both the server (triage, seed) and the client (map, UI).

// Departments the AI agent can route an issue to. Kept as a closed set so routing
// is realistic and the model can be constrained via a schema enum.
export const DEPARTMENTS = [
  "Roads & Transport",
  "Sanitation & Waste",
  "Parks & Green Spaces",
  "Water & Drainage",
  "Street Lighting & Electrical",
  "Public Safety",
  "Buildings & Code Enforcement",
  "Other",
] as const;

export type Department = (typeof DEPARTMENTS)[number];

// Demo city center. Tiles will render real streets so the map looks alive on camera.
export const CITY = {
  name: "Downtown",
  region: "San Francisco, CA",
  lat: 37.7799,
  lng: -122.4194,
  zoom: 14,
};

// Severity 1 (minor) -> 5 (critical), mapped to a green->red ramp.
export function severityColor(severity: number): string {
  switch (severity) {
    case 1:
      return "#22c55e";
    case 2:
      return "#84cc16";
    case 3:
      return "#eab308";
    case 4:
      return "#f97316";
    default:
      return "#ef4444";
  }
}

export function severityLabel(severity: number): string {
  return ["", "Minor", "Low", "Moderate", "High", "Critical"][severity] ?? "Unknown";
}

// Small deterministic-ish jitter around the city center for reports with no picked point.
export function jitterNearCity(seed: number) {
  const dx = (Math.sin(seed * 12.9898) * 43758.5453) % 1;
  const dy = (Math.sin(seed * 78.233) * 12543.231) % 1;
  return {
    lat: CITY.lat + dx * 0.02,
    lng: CITY.lng + dy * 0.02,
  };
}
