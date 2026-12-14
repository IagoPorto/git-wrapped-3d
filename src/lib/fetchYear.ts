// Fetch one user's year from GitHub, with validation, opt-outs and a cache.
// I/O is injected (fetch, cache, token) so this stays testable without a Worker.
import { findCompanions, type CompanionStats } from "./companions";
import { COMMITS_QUERY, normalize, USERNAME_RE, YEAR_QUERY, type RawCommitsResponse, type RawYearResponse, type YearData } from "./github";

export const CACHE_TTL_SECONDS = 6 * 60 * 60; // current year: 6 h
export const CACHE_TTL_PAST_SECONDS = 24 * 60 * 60; // finished years barely change: 24 h, our upper limit
/** contributionsCollection has no data before GitHub's launch year. */
export const FIRST_YEAR = 2008;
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
  | { ok: false; error: "invalid_username" | "invalid_year" | "opted_out" | "not_found" | "rate_limited" | "upstream" };

export function isValidUsername(u: string): boolean {
  return USERNAME_RE.test(u);
}

/** Parse a year from the URL. Only 4-digit years from FIRST_YEAR to the current year. */
export function parseYear(raw: string, now: Date = new Date()): number | null {
  if (!/^\d{4}$/.test(raw)) return null;
  const y = Number(raw);
  return y >= FIRST_YEAR && y <= now.getUTCFullYear() ? y : null;
}

/** Years a user can pick: from the year they joined (or FIRST_YEAR) to the current year. */
export function availableYears(joinedYear: number, now: Date = new Date()): number[] {
  const last = now.getUTCFullYear();
  const first = Math.min(Math.max(joinedYear, FIRST_YEAR), last);
  return Array.from({ length: last - first + 1 }, (_, i) => first + i);
}

export async function fetchYear(rawUsername: string, year: number, deps: Deps): Promise<YearResult> {
  const username = rawUsername.trim();
  if (!isValidUsername(username)) return { ok: false, error: "invalid_username" };
  const now = (deps.now ?? (() => new Date()))();
  if (parseYear(String(year), now) === null) return { ok: false, error: "invalid_year" };

  // v3: cached entries include joinedYear and companions
  const key = `v3:y:${year}:${username.toLowerCase()}`;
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

  // Optional extra: never fails the page, just leaves companions as null.
  const user = body.data.user;
  const repoIds = user.contributionsCollection.commitContributionsByRepository
    .filter((r) => !r.repository.isPrivate && r.repository.id)
    .map((r) => r.repository.id as string);
  if (user.id && repoIds.length) {
    data.companions = await fetchCompanions(doFetch, deps.token, user.id, repoIds, year, {
      login: data.login,
      name: data.name,
    });
  }

  const ttl = year < now.getUTCFullYear() ? CACHE_TTL_PAST_SECONDS : CACHE_TTL_SECONDS;
  await deps.cache.put(key, JSON.stringify(data), { expirationTtl: ttl });
  return { ok: true, data, cached: false };
}

/** The year being wrapped: the current one from December, the previous one before that. */
export function wrappedYear(now: Date = new Date()): number {
  return now.getUTCMonth() === 11 ? now.getUTCFullYear() : now.getUTCFullYear() - 1;
}

/** Read the user's commit messages for the year and tally co-authors. null on any failure. */
async function fetchCompanions(
  doFetch: typeof fetch,
  token: string,
  userId: string,
  repoIds: string[],
  year: number,
  self: { login: string; name: string | null },
): Promise<CompanionStats | null> {
  try {
    const res = await doFetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "User-Agent": "git-wrapped-3d" },
      body: JSON.stringify({
        query: COMMITS_QUERY,
        variables: { ids: repoIds, author: userId, since: `${year}-01-01T00:00:00Z`, until: `${year}-12-31T23:59:59Z` },
      }),
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const body = (await res.json()) as RawCommitsResponse;
    if (!body.data) return null;
    const messages = body.data.nodes.flatMap((n) => n?.defaultBranchRef?.target?.history?.nodes.map((c) => c.message) ?? []);
    return findCompanions(messages, self);
  } catch {
    return null;
  }
}
