// @ts-check
import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";

// https://docs.astro.build/en/guides/integrations-guide/cloudflare/
export default defineConfig({
  // Static by default; pages that need live data opt out with `export const prerender = false`.
  adapter: cloudflare({ imageService: "passthrough" }),
  session: false,
  vite: {
    // keep scripts as external files so the CSP can stay at script-src 'self'
    build: { assetsInlineLimit: 0 },
  },
});
