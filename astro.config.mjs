// @ts-check
import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";

// https://docs.astro.build/en/guides/integrations-guide/cloudflare/
export default defineConfig({
  site: "https://wrapped.iagoporto.com",
  // Static by default; pages that need live data opt out with `export const prerender = false`.
  adapter: cloudflare({ imageService: "passthrough" }),
  session: false,
  // /demo instead of /demo/ (no redirect, one canonical URL per page)
  build: { format: "file" },
  trailingSlash: "never",
  vite: {
    // keep scripts as external files so the CSP can stay at script-src 'self'
    build: { assetsInlineLimit: 0 },
  },
});
