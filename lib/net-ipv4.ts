// Force outbound fetch over IPv4.
//
// Some VPS hosts publish AAAA (IPv6) DNS records but have no working IPv6 route.
// Node's global fetch (undici) then stalls on the dead IPv6 path and fails with
// ETIMEDOUT, even though IPv4 works fine (curl survives via Happy Eyeballs).
// Pinning the connect family to IPv4 makes every fetch — including the Google
// OAuth/Vertex calls from @google/genai — use the route that actually works.

import dns from "node:dns";
import http from "node:http";
import https from "node:https";
import { Agent, setGlobalDispatcher } from "undici";

declare global {
  // eslint-disable-next-line no-var
  var __polisIpv4Pinned: boolean | undefined;
}

if (!globalThis.__polisIpv4Pinned) {
  // Prefer IPv4 in DNS resolution order.
  dns.setDefaultResultOrder("ipv4first");

  // google-auth / gaxios fetch the OAuth token via node-fetch over the global
  // http(s) agent. Pinning the agent's connect family to IPv4 is what actually
  // fixes the token call on this VPS (verified: token issues, IPv6 path stalls).
  // @types/node doesn't expose `.options` on Agent, but it exists at runtime.
  type AgentWithFamily = { options: { family?: number } };
  (http.globalAgent as unknown as AgentWithFamily).options.family = 4;
  (https.globalAgent as unknown as AgentWithFamily).options.family = 4;

  // @google/genai content calls go through global fetch (undici); pin it too.
  setGlobalDispatcher(new Agent({ connect: { family: 4 } }));

  globalThis.__polisIpv4Pinned = true;
}

export {};
