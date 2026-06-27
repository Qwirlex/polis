import { triage } from "@/lib/gemini";
import type { TriageRequest } from "@/lib/types";

// POST /api/triage — citizen report in, structured AI triage out.
export async function POST(request: Request) {
  let body: TriageRequest;
  try {
    body = (await request.json()) as TriageRequest;
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!body.text && !body.imageBase64) {
    return Response.json(
      { error: "Provide at least a description or a photo." },
      { status: 400 },
    );
  }

  try {
    const result = await triage(body);
    return Response.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Triage failed.";
    console.error("[triage] error:", message);
    return Response.json({ error: message }, { status: 500 });
  }
}
