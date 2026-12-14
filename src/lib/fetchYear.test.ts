import { describe, expect, it, vi } from "vitest";
import raw from "../data/fixtures/iagoporto-2026.json";
import { availableYears, CACHE_TTL_PAST_SECONDS, CACHE_TTL_SECONDS, fetchYear, isValidUsername, parseYear, wrappedYear, type Cache } from "./fetchYear";

function memoryCache(): Cache & { store: Map<string, string> } {
  const store = new Map<string, string>();
  return {
    store,
    get: async (k) => store.get(k) ?? null,
    put: async (k, v) => void store.set(k, v),
  };
}

const ok = (body: unknown, init: ResponseInit = {}) =>
  new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" }, ...init });

describe("isValidUsername", () => {
  it.each(["IagoPorto", "a", "a-b", "a1-b2-c3", "x".repeat(39)])("accepts %s", (u) => {
    expect(isValidUsername(u)).toBe(true);
  });
  it.each(["", "-a", "a-", "a--b", "a_b", "a b", "x".repeat(40), "<script>", "a/b", "../etc"])("rejects %s", (u) => {
    expect(isValidUsername(u)).toBe(false);
  });
});

describe("fetchYear", () => {
  it("rejects invalid usernames without calling GitHub", async () => {
    const fetch = vi.fn();
    const r = await fetchYear("bad user", 2026, { token: "t", cache: memoryCache(), fetch });
    expect(r).toEqual({ ok: false, error: "invalid_username" });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("respects the opt-out list", async () => {
    const fetch = vi.fn();
    const r = await fetchYear("Someone", 2026, { token: "t", cache: memoryCache(), fetch, optOut: new Set(["someone"]) });
    expect(r).toEqual({ ok: false, error: "opted_out" });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("sends the username only as a GraphQL variable and caches the result", async () => {
    const cache = memoryCache();
    const fetch = vi.fn(async () => ok(raw));
    const r = await fetchYear("IagoPorto", 2026, { token: "secret", cache, fetch });

    expect(r.ok && r.data.total).toBe(434);
    expect(r.ok && r.cached).toBe(false);
    const [, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    const sent = JSON.parse(init.body as string);
    expect(sent.query).not.toContain("IagoPorto");
    expect(sent.variables.login).toBe("IagoPorto");
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer secret");

    const again = await fetchYear("iagoporto", 2026, { token: "secret", cache, fetch });
    expect(again.ok && again.cached).toBe(true);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("maps a missing user to not_found and caches the miss", async () => {
    const cache = memoryCache();
    const fetch = vi.fn(async () => ok({ data: { user: null }, errors: [{ type: "NOT_FOUND" }] }));
    expect(await fetchYear("ghost", 2026, { token: "t", cache, fetch })).toEqual({ ok: false, error: "not_found" });
    expect(await fetchYear("ghost", 2026, { token: "t", cache, fetch })).toEqual({ ok: false, error: "not_found" });
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("maps 403/429 to rate_limited and does not cache it", async () => {
    const cache = memoryCache();
    const fetch = vi.fn(async () => new Response("", { status: 429 }));
    expect(await fetchYear("a", 2026, { token: "t", cache, fetch })).toEqual({ ok: false, error: "rate_limited" });
    expect(cache.store.size).toBe(0);
  });

  it("maps network errors and bad JSON to upstream", async () => {
    const boom = vi.fn(async () => { throw new Error("network"); });
    expect(await fetchYear("a", 2026, { token: "t", cache: memoryCache(), fetch: boom })).toEqual({ ok: false, error: "upstream" });
    const bad = vi.fn(async () => new Response("not json", { status: 200 }));
    expect(await fetchYear("a", 2026, { token: "t", cache: memoryCache(), fetch: bad })).toEqual({ ok: false, error: "upstream" });
  });
});

describe("wrappedYear", () => {
  it("uses the current year in December and the previous one before", () => {
    expect(wrappedYear(new Date("2026-12-13T00:00:00Z"))).toBe(2026);
    expect(wrappedYear(new Date("2027-01-10T00:00:00Z"))).toBe(2026);
    expect(wrappedYear(new Date("2027-11-30T00:00:00Z"))).toBe(2026);
  });
});

describe("parseYear", () => {
  const now = new Date("2026-12-13T00:00:00Z");
  it.each(["2008", "2019", "2026"])("accepts %s", (y) => expect(parseYear(y, now)).toBe(Number(y)));
  it.each(["2007", "2027", "26", "02026", "2025.0", "2025a", "", "-2025", " 2025"])("rejects %j", (y) => {
    expect(parseYear(y, now)).toBeNull();
  });
});

describe("availableYears", () => {
  const now = new Date("2026-03-01T00:00:00Z");
  it("runs from the year the user joined to the current year", () => {
    expect(availableYears(2023, now)).toEqual([2023, 2024, 2025, 2026]);
  });
  it("never starts before 2008 or after the current year", () => {
    expect(availableYears(2005, now)[0]).toBe(2008);
    expect(availableYears(2030, now)).toEqual([2026]);
  });
});

describe("fetchYear with years", () => {
  const now = () => new Date("2026-12-13T00:00:00Z");

  it("rejects years outside the chart without calling GitHub", async () => {
    const fetch = vi.fn();
    for (const y of [2007, 2027]) {
      expect(await fetchYear("a", y, { token: "t", cache: memoryCache(), fetch, now })).toEqual({ ok: false, error: "invalid_year" });
    }
    expect(fetch).not.toHaveBeenCalled();
  });

  it("asks GitHub for exactly that calendar year", async () => {
    const fetch = vi.fn(async () => ok(raw));
    await fetchYear("a", 2026, { token: "t", cache: memoryCache(), fetch, now });
    const [, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    const { variables } = JSON.parse(init.body as string);
    expect(variables.from).toBe("2026-01-01T00:00:00Z");
    expect(variables.to).toBe("2026-12-31T23:59:59Z");
  });

  it("keeps finished years for 24 h and the current year for 6 h", async () => {
    const ttls: number[] = [];
    const cache: Cache = { get: async () => null, put: async (_k, _v, o) => void ttls.push(o.expirationTtl) };
    const fetch = vi.fn(async () => ok(raw));
    await fetchYear("a", 2026, { token: "t", cache, fetch, now });
    await fetchYear("a", 2026, { token: "t", cache, fetch, now: () => new Date("2027-02-01T00:00:00Z") });
    expect(ttls).toEqual([CACHE_TTL_SECONDS, CACHE_TTL_PAST_SECONDS]);
    expect(CACHE_TTL_PAST_SECONDS).toBeLessThanOrEqual(24 * 60 * 60);
  });

  it("reports the year the account was created", async () => {
    const r = await fetchYear("a", 2026, { token: "t", cache: memoryCache(), fetch: vi.fn(async () => ok(raw)), now });
    expect(r.ok && r.data.joinedYear).toBeGreaterThanOrEqual(2008);
  });
});

describe("fetchYear companions", () => {
  const now = () => new Date("2026-12-13T00:00:00Z");
  // The fixture predates ids; give the user and repos ids, and mark one repo private.
  const withIds = () => {
    const r = structuredClone(raw) as typeof raw & { data: { user: { id?: string } } };
    r.data.user.id = "U_1";
    r.data.user.contributionsCollection.commitContributionsByRepository.forEach((c, i) => {
      (c.repository as { id?: string }).id = `R_${i}`;
    });
    (r.data.user.contributionsCollection.commitContributionsByRepository[0].repository as { isPrivate: boolean }).isPrivate = true;
    return r;
  };
  const commits = (...messages: string[]) =>
    ok({ data: { nodes: [{ defaultBranchRef: { target: { history: { nodes: messages.map((message) => ({ message })) } } } }, null] } });

  it("asks for the user's own commits in public repos only, with ids as variables", async () => {
    const fetch = vi.fn().mockResolvedValueOnce(ok(withIds())).mockResolvedValueOnce(commits("x"));
    await fetchYear("iagoporto", 2026, { token: "t", cache: memoryCache(), fetch, now });
    expect(fetch).toHaveBeenCalledTimes(2);
    const { query, variables } = JSON.parse((fetch.mock.calls[1][1] as RequestInit).body as string);
    expect(query).not.toContain("U_1");
    expect(variables.author).toBe("U_1");
    expect(variables.ids).not.toContain("R_0"); // the private one
    expect(variables.ids.length).toBeGreaterThan(0);
    expect(variables.since).toBe("2026-01-01T00:00:00Z");
  });

  it("finds the binary companion", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(ok(withIds()))
      .mockResolvedValueOnce(commits("a\n\nCo-Authored-By: Claude <noreply@anthropic.com>", "b\n\nCo-Authored-By: Claude <noreply@anthropic.com>", "c"));
    const r = await fetchYear("iagoporto", 2026, { token: "t", cache: memoryCache(), fetch, now });
    expect(r.ok && r.data.companions).toEqual({ scanned: 3, agentCommits: 2, companions: [{ name: "Claude", kind: "agent", commits: 2 }] });
  });

  it("still renders the year when the commits query fails", async () => {
    for (const second of [new Response("", { status: 502 }), new Response("nope"), ok({ errors: [{ type: "X" }] })]) {
      const fetch = vi.fn().mockResolvedValueOnce(ok(withIds())).mockResolvedValueOnce(second);
      const r = await fetchYear("iagoporto", 2026, { token: "t", cache: memoryCache(), fetch, now });
      expect(r.ok && r.data.total).toBe(434);
      expect(r.ok && r.data.companions).toBeNull();
    }
    const boom = vi.fn().mockResolvedValueOnce(ok(withIds())).mockRejectedValueOnce(new Error("timeout"));
    const r = await fetchYear("iagoporto", 2026, { token: "t", cache: memoryCache(), fetch: boom, now });
    expect(r.ok && r.data.companions).toBeNull();
  });

  it("skips the second call when ids are missing", async () => {
    const fetch = vi.fn(async () => ok(raw));
    await fetchYear("iagoporto", 2026, { token: "t", cache: memoryCache(), fetch, now });
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
