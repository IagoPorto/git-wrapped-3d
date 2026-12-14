import { describe, expect, it } from "vitest";
import type { Day, YearData } from "./github";
import { computeStats, longestStreak } from "./stats";

const day = (date: string, count: number): Day => ({ date, count, weekday: new Date(date).getUTCDay(), week: 0 });

const base = (days: Day[], extra: Partial<YearData> = {}): YearData => ({
  login: "x", name: null, avatarUrl: "", year: 2026, joinedYear: 2020, followers: 0,
  total: days.reduce((a, d) => a + d.count, 0),
  commits: 0, pullRequests: 0, issues: 0, reviews: 0, repoCount: 0,
  days, repos: [], companions: null, ...extra,
});

describe("longestStreak", () => {
  it("finds the longest run of active days", () => {
    const s = longestStreak([day("2026-01-01", 1), day("2026-01-02", 3), day("2026-01-03", 0), day("2026-01-04", 1), day("2026-01-05", 1), day("2026-01-06", 2)]);
    expect(s).toEqual({ length: 3, start: "2026-01-04", end: "2026-01-06" });
  });
  it("is zero for an empty year", () => {
    expect(longestStreak([day("2026-01-01", 0)]).length).toBe(0);
  });
});

describe("computeStats", () => {
  it("picks The Marathoner for a 30+ day streak", () => {
    const days = Array.from({ length: 40 }, (_, i) => day(new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10), 1));
    expect(computeStats(base(days)).archetype.id).toBe("marathoner");
  });

  it("falls back to The Explorer for a quiet year", () => {
    expect(computeStats(base([day("2026-03-03", 1), day("2026-03-10", 0)])).archetype.id).toBe("explorer");
  });

  it("weights languages by contributions", () => {
    const s = computeStats(base([day("2026-01-01", 1)], {
      repos: [
        { name: "a/x", stars: 0, language: "Rust", contributions: 30 },
        { name: "a/y", stars: 0, language: "Go", contributions: 10 },
        { name: "a/z", stars: 0, language: null, contributions: 99 },
      ],
    }));
    expect(s.languages).toEqual([{ name: "Rust", share: 0.75 }, { name: "Go", share: 0.25 }]);
  });
});
