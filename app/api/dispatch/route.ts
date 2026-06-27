import { sendDispatch } from "@/lib/email";
import type { Report } from "@/lib/types";

// POST /api/dispatch — email the agent's drafted official request to the department inbox.
export async function POST(request: Request) {
  let body: Report & { to?: string };
  try {
    body = (await request.json()) as Report & { to?: string };
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!body?.officialLetter || !body?.department) {
    return Response.json({ error: "Missing report fields." }, { status: 400 });
  }

  try {
    const result = await sendDispatch(body, body.to);
    return Response.json({ ok: true, ...result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Dispatch failed.";
    console.error("[dispatch] error:", message);
    return Response.json({ error: message }, { status: 500 });
  }
}
