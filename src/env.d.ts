// Minimal types for the Cloudflare runtime pieces we use.
// Secrets are set with Cloudflare (never in code). Locally they come from .dev.vars.
declare module "cloudflare:workers" {
  export const env: {
    GITHUB_TOKEN?: string;
  };
}
