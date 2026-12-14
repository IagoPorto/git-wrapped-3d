// "Binary companion": who co-writes your commits most, an AI agent or a person.
// Pure functions over commit messages; detection only sees agents that sign their work
// (Co-authored-by trailers or a "Generated with…" line). Inline autocomplete leaves no trace.

export type CompanionKind = "agent" | "human";

export interface Companion {
  name: string;
  kind: CompanionKind;
  commits: number;
}

export interface CompanionStats {
  /** Commits whose messages were read. */
  scanned: number;
  /** Commits with at least one AI agent as co-author. */
  agentCommits: number;
  /** Everyone found, most frequent first. */
  companions: Companion[];
}

interface AgentRule {
  name: string;
  test: (coName: string, coEmail: string) => boolean;
}

// Order matters: the first match wins.
const AGENTS: AgentRule[] = [
  { name: "Claude", test: (n, e) => /^claude\b/i.test(n) || e.endsWith("@anthropic.com") },
  { name: "GitHub Copilot", test: (n, e) => /copilot/i.test(n) || /copilot/i.test(e) },
  { name: "Cursor", test: (n, e) => /cursor/i.test(n) || e.endsWith("@cursor.com") },
  { name: "Codex", test: (n, e) => /\bcodex\b/i.test(n) || e.endsWith("@openai.com") },
  { name: "Devin", test: (n, e) => /\bdevin\b/i.test(n) || /devin-ai/i.test(e) || e.endsWith("@cognition.ai") },
  { name: "Jules", test: (n, e) => /\bjules\b/i.test(n) || /google-labs-jules/i.test(e) },
  { name: "Gemini", test: (n) => /\bgemini\b/i.test(n) },
  { name: "Windsurf", test: (n, e) => /windsurf|codeium/i.test(n) || /codeium|windsurf/i.test(e) },
  { name: "Aider", test: (n) => /^aider\b/i.test(n) },
  { name: "Amazon Q", test: (n) => /amazon q\b/i.test(n) },
];

// Automation that isn't a companion: dependency bots, CI, GitHub's own merge noise.
const IGNORED = /\[bot\]|dependabot|renovate|github-actions|actions-user|^github$|noreply@github\.com$/i;

// Co-authored-by: Name <email>   (GitHub's trailer, any case)
const TRAILER = /^co-authored-by:\s*(.+?)\s*<([^>]*)>\s*$/gim;

function agentFor(name: string, email: string): string | null {
  return AGENTS.find((a) => a.test(name, email.toLowerCase()))?.name ?? null;
}

/** Agents and people credited in one commit message (each counted once per commit). */
export function companionsInMessage(message: string): { agents: Set<string>; humans: Map<string, string> } {
  const agents = new Set<string>();
  const humans = new Map<string, string>(); // key (email or name, lowercase) → display name

  for (const m of message.matchAll(TRAILER)) {
    const name = m[1].trim();
    const email = m[2].trim().toLowerCase();
    if (!name) continue;
    // Agents first: some sign with a [bot] address (Devin, Copilot's coding agent)
    const agent = agentFor(name, email);
    if (agent) agents.add(agent);
    else if (!IGNORED.test(name) && !IGNORED.test(email)) humans.set(email || name.toLowerCase(), name);
  }

  // Agents that sign with a footer instead of (or as well as) a trailer
  if (/generated with \[?claude code\]?/i.test(message)) agents.add("Claude");
  if (/^aider: /im.test(message)) agents.add("Aider");

  return { agents, humans };
}

/**
 * Tally companions across the user's commits.
 * `self` (login and display name) is excluded so co-authoring yourself doesn't count.
 */
export function findCompanions(messages: string[], self: { login: string; name: string | null }): CompanionStats {
  const selfKeys = [self.login, self.name ?? ""].map((s) => s.trim().toLowerCase()).filter(Boolean);
  const isSelf = (key: string, name: string) =>
    selfKeys.includes(name.toLowerCase()) || selfKeys.some((s) => key.startsWith(`${s}@`) || key.includes(`+${s}@`));

  const counts = new Map<string, Companion>();
  let agentCommits = 0;

  for (const msg of messages) {
    const { agents, humans } = companionsInMessage(msg);
    if (agents.size) agentCommits++;
    for (const a of agents) {
      const c = counts.get(`agent:${a}`) ?? { name: a, kind: "agent" as const, commits: 0 };
      c.commits++;
      counts.set(`agent:${a}`, c);
    }
    for (const [key, name] of humans) {
      if (isSelf(key, name)) continue;
      const c = counts.get(`human:${key}`) ?? { name, kind: "human" as const, commits: 0 };
      c.commits++;
      counts.set(`human:${key}`, c);
    }
  }

  const companions = [...counts.values()].sort((a, b) => b.commits - a.commits || a.name.localeCompare(b.name));
  return { scanned: messages.length, agentCommits, companions };
}
