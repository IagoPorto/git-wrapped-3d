// Best-effort per-IP limiter, held in the Worker isolate's memory.
// It only slows down bursts against a single isolate. Real protection comes from
// the response cache and a Cloudflare WAF rate-limiting rule (see README).
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 20;
const hits = new Map<string, { n: number; reset: number }>();

export function allow(ip: string | null, now = Date.now()): boolean {
  if (!ip) return true;
  const h = hits.get(ip);
  if (!h || h.reset < now) {
    if (hits.size > 5_000) hits.clear(); // bound memory
    hits.set(ip, { n: 1, reset: now + WINDOW_MS });
    return true;
  }
  h.n++;
  return h.n <= MAX_PER_WINDOW;
}
