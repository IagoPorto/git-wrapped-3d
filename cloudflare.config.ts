// Cloudflare Worker config, read by @astrojs/cloudflare (via @cloudflare/vite-plugin).
// Declaring GITHUB_TOKEN as a secret makes it available as `env.GITHUB_TOKEN`:
// locally from .dev.vars, in production from the Worker's secret store.
export default {
  worker: {
    name: "git-wrapped-3d",
    compatibilityDate: "2026-12-08",
    env: {
      GITHUB_TOKEN: { type: "secret" },
    },
  },
};
