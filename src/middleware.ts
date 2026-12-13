// Security headers for server-rendered responses. Static pages get the same set from public/_headers.
// Skipped in dev: Vite injects inline scripts for HMR that the CSP would (rightly) block.
import { defineMiddleware } from "astro:middleware";
import { SECURITY_HEADERS } from "./lib/securityHeaders";

export const onRequest = defineMiddleware(async (_ctx, next) => {
  const res = await next();
  if (import.meta.env.DEV) return res;
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) res.headers.set(k, v);
  return res;
});
