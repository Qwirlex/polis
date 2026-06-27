// Runs once at server startup (before any request). Guaranteed to execute, so it
// is the reliable place to pin outbound networking to IPv4 — the VPS advertises
// AAAA records but has no IPv6 route, which otherwise stalls the Google auth calls.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./lib/net-ipv4");
  }
}
