import { describe, expect, it } from "vitest";
import type { Day, YearData } from "./github";
import { computeStats } from "./stats";
import { badgeMessageSvg, badgeSvg, escapeXml, parseTheme } from "./badge";

const day = (date: string, count: number): Day => ({ date, count, weekday: new Date(date).getUTCDay(), week: 0 });
const days = Array.from({ length: 365 }, (_, i) => day(new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10), i % 3));
const data = (extra: Partial<YearData> = {}): YearData => ({
  login: "octo", name: "Octo Cat", avatarUrl: "", year: 2026, joinedYear: 2020, followers: 0,
  total: days.reduce((a, d) => a + d.count, 0), commits: 0, pullRequests: 0, issues: 0, reviews: 0, repoCount: 0,
  days, repos: [], companions: null, ...extra,
});

describe("badgeSvg", () => {
  it("draws one star per day and the headline numbers", () => {
    const d = data();
    const svg = badgeSvg(d, computeStats(d));
    expect(svg.startsWith("<svg")).toBe(true);
    expect(svg.match(/<circle/g)!.length).toBeGreaterThanOrEqual(365);
    expect(svg).toContain(`${d.total.toLocaleString("en")} contributions`);
    expect(svg).toContain("Octo Cat");
  });

  it("escapes names from GitHub so they can't inject markup", () => {
    const d = data({ name: `<script>alert("x")</script>&` });
    const svg = badgeSvg(d, computeStats(d));
    expect(svg).not.toContain("<script>");
    expect(svg).toContain("&lt;script&gt;");
  });

  it("has no scripts, links or external references", () => {
    const d = data();
    const svg = badgeSvg(d, computeStats(d), "night");
    expect(svg).not.toMatch(/<script|href=|url\(|@import|<image/i);
  });

  it("shortens very long names", () => {
    const d = data({ name: "A".repeat(60) });
    expect(badgeSvg(d, computeStats(d))).toContain(`${"A".repeat(21)}…`);
  });
});

describe("helpers", () => {
  it("escapes all XML specials", () => {
    expect(escapeXml(`<&>"'`)).toBe("&lt;&amp;&gt;&quot;&apos;");
  });
  it("parses themes, defaulting to paper", () => {
    expect(parseTheme(null)).toBe("paper");
    expect(parseTheme("dark")).toBe("night");
    expect(parseTheme("night")).toBe("night");
    expect(parseTheme("<x>")).toBe("paper");
  });
  it("escapes error messages too", () => {
    expect(badgeMessageSvg("<b>")).toContain("&lt;b&gt;");
  });
});
