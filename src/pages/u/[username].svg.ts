// /u/<username>.svg — a small card for GitHub profile READMEs.
// Optional query: ?year=YYYY and ?theme=night. Uses the same cached fetch as the user page.
import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { badgeMessageSvg, badgeSvg, parseTheme } from "../../lib/badge";
import { edgeCache } from "../../lib/edgeCache";
import { fetchYear, isValidUsername, parseYear, wrappedYear } from "../../lib/fetchYear";
import { OPT_OUT } from "../../lib/optout";
import { allow } from "../../lib/rateLimit";
import { computeStats } from "../../lib/stats";

export const prerender = false;

const MESSAGES = {
  invalid_username: "not a GitHub username",
  invalid_year: "that year isn't on the chart",
  opted_out: "this sky is private",
  not_found: "no such observer",
  rate_limited: "too many telescopes, try later",
  upstream: "clouds over the observatory",
} as const;
const STATUS = { invalid_username: 400, invalid_year: 400, opted_out: 404, not_found: 404, rate_limited: 429, upstream: 503 } as const;

const svg = (body: string, status: number, cacheControl: string) =>
  new Response(body, { status, headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": cacheControl } });

export const GET: APIRoute = async ({ params, request, url }) => {
  const theme = parseTheme(url.searchParams.get("theme"));
  const username = params.username ?? "";
  const rawYear = url.searchParams.get("year");
  const year = rawYear === null ? wrappedYear() : parseYear(rawYear);
  // GitHub fetches README images from a handful of shared proxy IPs ("github-camo"),
  // so a per-IP limit would break every badge at once. The edge cache carries that load.
  const viaCamo = (request.headers.get("user-agent") ?? "").startsWith("github-camo");

  const fail = (error: keyof typeof MESSAGES) => svg(badgeMessageSvg(MESSAGES[error], theme), STATUS[error], "no-store");

  if (!isValidUsername(username)) return fail("invalid_username");
  if (year === null) return fail("invalid_year");
  if (!viaCamo && !allow(request.headers.get("cf-connecting-ip"))) return fail("rate_limited");
  if (!env.GITHUB_TOKEN) return fail("upstream");

  const result = await fetchYear(username, year, { token: env.GITHUB_TOKEN, cache: edgeCache(), optOut: OPT_OUT });
  if (!result.ok) return fail(result.error);
  return svg(badgeSvg(result.data, computeStats(result.data), theme), 200, "public, max-age=3600");
};
