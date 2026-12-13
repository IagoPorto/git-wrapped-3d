// Pure functions: YearData in, numbers and archetype out. No I/O here.
import type { Day, YearData } from "./github";

export interface Streak { length: number; start: string; end: string }

export interface YearStats {
  activeDays: number;
  longestStreak: Streak;
  bestDay: Day;
  bestMonth: { month: number; count: number };
  weekendShare: number; // 0..1
  busiestWeekday: number; // 0 = Sunday
  languages: { name: string; share: number }[];
  topRepos: YearData["repos"];
  archetype: Archetype;
}

export interface Archetype { id: string; title: string; line: string }

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function longestStreak(days: Day[]): Streak {
  let best: Streak = { length: 0, start: "", end: "" };
  let run = 0;
  let start = "";
  for (const d of days) {
    if (d.count > 0) {
      if (run === 0) start = d.date;
      run++;
      if (run > best.length) best = { length: run, start, end: d.date };
    } else {
      run = 0;
    }
  }
  return best;
}

export function computeStats(y: YearData): YearStats {
  const days = y.days;
  const active = days.filter((d) => d.count > 0);
  const bestDay = days.reduce((a, b) => (b.count > a.count ? b : a), days[0] ?? { date: "", count: 0, weekday: 0, week: 0 });

  const byMonth = Array.from({ length: 12 }, () => 0);
  const byWeekday = Array.from({ length: 7 }, () => 0);
  for (const d of days) {
    byMonth[Number(d.date.slice(5, 7)) - 1] += d.count;
    byWeekday[d.weekday] += d.count;
  }
  const bestMonthIdx = byMonth.indexOf(Math.max(...byMonth));
  const sum = byWeekday.reduce((a, b) => a + b, 0) || 1;
  const weekendShare = (byWeekday[0] + byWeekday[6]) / sum;

  const langTotals = new Map<string, number>();
  for (const r of y.repos) {
    if (!r.language) continue;
    langTotals.set(r.language, (langTotals.get(r.language) ?? 0) + r.contributions);
  }
  const langSum = [...langTotals.values()].reduce((a, b) => a + b, 0) || 1;
  const languages = [...langTotals.entries()]
    .map(([name, n]) => ({ name, share: n / langSum }))
    .sort((a, b) => b.share - a.share);

  const streak = longestStreak(days);

  const stats = {
    activeDays: active.length,
    longestStreak: streak,
    bestDay,
    bestMonth: { month: bestMonthIdx, count: byMonth[bestMonthIdx] },
    weekendShare,
    busiestWeekday: byWeekday.indexOf(Math.max(...byWeekday)),
    languages,
    topRepos: [...y.repos].sort((a, b) => b.contributions - a.contributions).slice(0, 5),
  };
  return { ...stats, archetype: pickArchetype(y, stats) };
}

// Rules are checked in order; the first match wins. Keep them deterministic.
export function pickArchetype(y: YearData, s: Omit<YearStats, "archetype">): Archetype {
  const rules: [boolean, Archetype][] = [
    [s.longestStreak.length >= 30, { id: "marathoner", title: "The Marathoner", line: `${s.longestStreak.length} days without breaking the chain.` }],
    [y.reviews > y.pullRequests && y.reviews >= 20, { id: "reviewer", title: "The Gatekeeper", line: "You read more code than you wrote. Someone has to." }],
    [s.weekendShare >= 0.4, { id: "weekend", title: "The Weekend Warrior", line: `${Math.round(s.weekendShare * 100)}% of your work happened on Saturdays and Sundays.` }],
    [s.languages.length >= 5, { id: "polyglot", title: "The Polyglot", line: `${s.languages.length} languages. Your editor has seen things.` }],
    [y.pullRequests >= 50, { id: "shipper", title: "The Shipper", line: `${y.pullRequests} pull requests opened. Ship it.` }],
    [s.bestDay.count >= 25, { id: "comet", title: "The Comet", line: `${s.bestDay.count} contributions in a single day. Then silence.` }],
    [s.activeDays >= 180, { id: "constant", title: "The North Star", line: `Active on ${s.activeDays} days. Steady as a fixed star.` }],
  ];
  return rules.find(([ok]) => ok)?.[1] ?? { id: "explorer", title: "The Explorer", line: "A quiet year, charted all the same." };
}
