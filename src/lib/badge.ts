// Pure: YearData + stats in, a small standalone SVG card out, for GitHub profile READMEs.
// GitHub serves README images through its camo proxy as plain images, so the SVG must be
// self-contained: no scripts, no external fonts or links. Every text value is XML-escaped.
import type { YearData } from "./github";
import type { YearStats } from "./stats";

export type BadgeTheme = "paper" | "night";

const THEMES: Record<BadgeTheme, { bg: string; ink: string; soft: string; rule: string; accent: string }> = {
  paper: { bg: "#efe8d8", ink: "#1b2340", soft: "#6b7088", rule: "#c9c0ab", accent: "#cf4527" },
  night: { bg: "#0f1424", ink: "#e9e2cf", soft: "#9aa0b8", rule: "#2c3450", accent: "#ff6a45" },
};

export const BADGE_WIDTH = 480;
export const BADGE_HEIGHT = 180;

export function escapeXml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);
}

const clip = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1)}…` : s);

export function parseTheme(raw: string | null): BadgeTheme {
  return raw === "night" || raw === "dark" ? "night" : "paper";
}

export function badgeSvg(data: YearData, stats: YearStats, theme: BadgeTheme = "paper"): string {
  const t = THEMES[theme];
  const cx = 90, cy = 90, R = 72, inner = 0.3;
  const n = data.days.length || 365;
  const { start, end, length: streakLen } = stats.longestStreak;
  const radius = (w: number) => R * (inner + (w / 6) * (0.95 - inner));

  const rings = [0, 3, 6]
    .map((w) => `<circle cx="${cx}" cy="${cy}" r="${radius(w).toFixed(1)}" fill="none" stroke="${t.rule}" stroke-width="0.6"/>`)
    .join("");
  const stars = data.days
    .map((d, i) => {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      const r = radius(d.weekday);
      const x = (cx + Math.cos(a) * r).toFixed(1);
      const y = (cy + Math.sin(a) * r).toFixed(1);
      if (d.count === 0) return `<circle cx="${x}" cy="${y}" r="0.6" fill="${t.soft}" opacity="0.5"/>`;
      const streak = streakLen > 1 && d.date >= start && d.date <= end;
      const size = Math.min(1 + Math.sqrt(d.count) * 0.55, 4.2).toFixed(2);
      return `<circle cx="${x}" cy="${y}" r="${size}" fill="${streak ? t.accent : t.ink}"/>`;
    })
    .join("");

  const name = escapeXml(clip(data.name ?? data.login, 22));
  const login = escapeXml(clip(data.login, 39));
  const archetype = escapeXml(stats.archetype.title);
  const total = data.total.toLocaleString("en");
  const serif = "Georgia,'Times New Roman',serif";
  const mono = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${BADGE_WIDTH}" height="${BADGE_HEIGHT}" viewBox="0 0 ${BADGE_WIDTH} ${BADGE_HEIGHT}" role="img" aria-label="${login}'s ${data.year} in code: ${total} contributions, ${archetype}">`
    + `<title>${login}'s ${data.year} in code · Git Wrapped</title>`
    + `<rect x="0.5" y="0.5" width="${BADGE_WIDTH - 1}" height="${BADGE_HEIGHT - 1}" rx="6" fill="${t.bg}" stroke="${t.ink}" stroke-opacity="0.35"/>`
    + `<circle cx="${cx}" cy="${cy}" r="${R + 6}" fill="none" stroke="${t.ink}" stroke-width="1"/>`
    + rings + stars
    + `<circle cx="${cx}" cy="${cy}" r="1.4" fill="${t.ink}"/>`
    + `<text x="186" y="38" font-family="${mono}" font-size="10" letter-spacing="2" fill="${t.soft}">GIT WRAPPED · ${data.year}</text>`
    + `<text x="185" y="72" font-family="${serif}" font-size="26" font-style="italic" fill="${t.ink}">${name}</text>`
    + `<text x="186" y="104" font-family="${mono}" font-size="12" fill="${t.ink}">${total} contributions</text>`
    + `<text x="186" y="122" font-family="${mono}" font-size="12" fill="${t.ink}">${streakLen}-day longest chain</text>`
    + `<text x="185" y="152" font-family="${serif}" font-size="17" font-style="italic" fill="${t.accent}">${archetype}</text>`
    + `</svg>`;
}

/** A small card for when the chart can't be drawn (unknown user, GitHub down…). */
export function badgeMessageSvg(message: string, theme: BadgeTheme = "paper"): string {
  const t = THEMES[theme];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${BADGE_WIDTH}" height="60" viewBox="0 0 ${BADGE_WIDTH} 60" role="img" aria-label="${escapeXml(message)}">`
    + `<rect x="0.5" y="0.5" width="${BADGE_WIDTH - 1}" height="59" rx="6" fill="${t.bg}" stroke="${t.ink}" stroke-opacity="0.35"/>`
    + `<text x="20" y="35" font-family="ui-monospace,Menlo,monospace" font-size="12" fill="${t.soft}">GIT WRAPPED · ${escapeXml(message)}</text>`
    + `</svg>`;
}
