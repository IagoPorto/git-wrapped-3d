// Cache adapter backed by Cloudflare's Cache API (caches.default).
// Per data centre and needs no binding. Falls back to memory where it doesn't exist.
import type { Cache } from "./fetchYear";

const BASE = "https://cache.git-wrapped.internal/";

type CfCacheStorage = { default: globalThis.Cache };

export function edgeCache(): Cache {
  const cfCaches = (globalThis as unknown as { caches?: CfCacheStorage }).caches;
  const store = cfCaches?.default;
  if (!store) return memoryCache();

  return {
    async get(key) {
      const res = await store.match(BASE + encodeURIComponent(key));
      return res ? res.text() : null;
    },
    async put(key, value, { expirationTtl }) {
      await store.put(
        BASE + encodeURIComponent(key),
        new Response(value, { headers: { "Cache-Control": `public, max-age=${expirationTtl}` } }),
      );
    },
  };
}

function memoryCache(): Cache {
  const m = new Map<string, { v: string; exp: number }>();
  return {
    async get(k) {
      const e = m.get(k);
      if (!e || e.exp < Date.now()) return null;
      return e.v;
    },
    async put(k, v, { expirationTtl }) {
      m.set(k, { v, exp: Date.now() + expirationTtl * 1000 });
    },
  };
}
