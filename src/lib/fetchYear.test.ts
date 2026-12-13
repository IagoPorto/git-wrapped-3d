import { describe, expect, it, vi } from "vitest";
import raw from "../data/fixtures/iagoporto-2026.json";
import { fetchYear, isValidUsername, wrappedYear, type Cache } from "./fetchYear";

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
