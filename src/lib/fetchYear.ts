// Fetch one user's year from GitHub, with validation, opt-outs and a cache.
// I/O is injected (fetch, cache, token) so this stays testable without a Worker.
import { normalize, USERNAME_RE, YEAR_QUERY, type RawYearResponse, type YearData } from "./github";

export const CACHE_TTL_SECONDS = 6 * 60 * 60; // 6 h, well under the 24 h promise
export const FETCH_TIMEOUT_MS = 8_000;

export interface Cache {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, opts: { expirationTtl: number }): Promise<void>;
}

export interface Deps {
  token: string;
  cache: Cache;
  fetch?: typeof fetch;
  optOut?: ReadonlySet<string>;
  now?: () => Date;
}

export type YearResult =
  | { ok: true; data: YearData; cached: boolean }
  | { ok: false; error: "invalid_username" | "opted_out" | "not_found" | "rate_limited" | "upstream" };

export function isValidUsername(u: string): boolean {
  return USERNAME_RE.test(u);
}

export async function fetchYear(rawUsername: string, year: number, deps: Deps): Promise<YearResult> {
  const username = rawUsername.trim();
  if (!isValidUsername(username)) return { ok: false, error: "invalid_username" };

  const key = `y:${year}:${username.toLowerCase()}`;
  if (deps.optOut?.has(username.toLowerCase())) return { ok: false, error: "opted_out" };

  const hit = await deps.cache.get(key);
  if (hit) {
    if (hit === "404") return { ok: false, error: "not_found" };
    return { ok: true, data: JSON.parse(hit) as YearData, cached: true };
  }

  const doFetch = deps.fetch ?? fetch;
  let res: Response;
  try {
    res = await doFetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${deps.token}`,
        "Content-Type": "application/json",
        "User-Agent": "git-wrapped-3d",
      },
      body: JSON.stringify({
        query: YEAR_QUERY,
        // user input only ever travels as a GraphQL variable
        variables: { login: username, from: `${year}-01-01T00:00:00Z`, to: `${year}-12-31T23:59:59Z` },
      }),
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
  } catch {
    return { ok: false, error: "upstream" };
  }

  if (res.status === 403 || res.status === 429) {
    return { ok: false, error: "rate_limited" };
  }
  if (!res.ok) return { ok: false, error: "upstream" };

  let body: RawYearResponse & { errors?: { type?: string }[] };
  try {
    body = (await res.json()) as typeof body;
  } catch {
    return { ok: false, error: "upstream" };
  }

  if (body.errors?.some((e) => e.type === "RATE_LIMITED")) return { ok: false, error: "rate_limited" };
  if (body.errors?.some((e) => e.type === "NOT_FOUND") || !body.data?.user) {
    await deps.cache.put(key, "404", { expirationTtl: 60 * 60 });
    return { ok: false, error: "not_found" };
  }
  if (body.errors?.length) return { ok: false, error: "upstream" };

  const data = normalize(body, year);
  if (!data) return { ok: false, error: "not_found" };

  await deps.cache.put(key, JSON.stringify(data), { expirationTtl: CACHE_TTL_SECONDS });
  return { ok: true, data, cached: false };
}

/** The year being wrapped: the current one from December, the previous one before that. */
export function wrappedYear(now: Date = new Date()): number {
  return now.getUTCMonth() === 11 ? now.getUTCFullYear() : now.getUTCFullYear() - 1;
}
