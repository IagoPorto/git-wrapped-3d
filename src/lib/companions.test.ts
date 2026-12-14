import { describe, expect, it } from "vitest";
import { companionsInMessage, findCompanions } from "./companions";

const msg = (subject: string, ...trailers: string[]) => [subject, "", ...trailers].join("\n");
const self = { login: "iagoporto", name: "Iago Porto" };

describe("companionsInMessage", () => {
  it.each([
    ["Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>", "Claude"],
    ["Co-authored-by: Claude <noreply@anthropic.com>", "Claude"],
    ["Co-authored-by: Copilot <175728472+Copilot@users.noreply.github.com>", "GitHub Copilot"],
    ["Co-authored-by: Cursor Agent <cursoragent@cursor.com>", "Cursor"],
    ["Co-authored-by: Codex <codex@openai.com>", "Codex"],
    ["Co-authored-by: Devin AI <158243242+devin-ai-integration[bot]@users.noreply.github.com>", "Devin"],
    ["Co-authored-by: copilot-swe-agent[bot] <198982749+Copilot@users.noreply.github.com>", "GitHub Copilot"],
    ["Co-authored-by: google-labs-jules <jules@google.com>", "Jules"],
    ["Co-authored-by: aider (gpt-5) <noreply@aider.chat>", "Aider"],
  ])("detects %s", (trailer, agent) => {
    const { agents } = companionsInMessage(msg("Fix thing", trailer));
    expect([...agents]).toEqual(agent ? [agent] : []);
  });

  it("detects Claude Code's footer even without a trailer", () => {
    expect([...companionsInMessage("Add X\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)").agents]).toEqual(["Claude"]);
  });

  it("detects aider's commit prefix", () => {
    expect([...companionsInMessage("aider: refactor parser").agents]).toEqual(["Aider"]);
  });

  it("treats other co-authors as people and ignores bots", () => {
    const { agents, humans } = companionsInMessage(
      msg("Pair on X", "Co-authored-by: Ana López <ana@example.com>", "Co-authored-by: dependabot[bot] <support@github.com>", "Co-authored-by: github-actions <41898282+github-actions[bot]@users.noreply.github.com>"),
    );
    expect(agents.size).toBe(0);
    expect([...humans.values()]).toEqual(["Ana López"]);
  });

  it("ignores trailer-like text in the middle of a line", () => {
    expect(companionsInMessage("Mention Co-authored-by: Claude <noreply@anthropic.com> inline").agents.size).toBe(0);
  });

  it("counts an agent once per commit", () => {
    const { agents } = companionsInMessage(
      msg("X", "Co-Authored-By: Claude <noreply@anthropic.com>", "Co-Authored-By: Claude Opus <noreply@anthropic.com>", "", "Generated with Claude Code"),
    );
    expect([...agents]).toEqual(["Claude"]);
  });
});

describe("findCompanions", () => {
  it("ranks companions and counts agent-assisted commits", () => {
    const messages = [
      msg("a", "Co-Authored-By: Claude <noreply@anthropic.com>"),
      msg("b", "Co-Authored-By: Claude <noreply@anthropic.com>", "Co-authored-by: Ana <ana@example.com>"),
      msg("c", "Co-authored-by: Ana <ana@example.com>"),
      msg("d", "Co-authored-by: Ana <ana@example.com>"),
      msg("e", "Co-authored-by: Copilot <1+Copilot@users.noreply.github.com>"),
      "f",
    ];
    const s = findCompanions(messages, self);
    expect(s.scanned).toBe(6);
    expect(s.agentCommits).toBe(3);
    expect(s.companions).toEqual([
      { name: "Ana", kind: "human", commits: 3 },
      { name: "Claude", kind: "agent", commits: 2 },
      { name: "GitHub Copilot", kind: "agent", commits: 1 },
    ]);
  });

  it("does not count the user as their own companion", () => {
    const s = findCompanions(
      [msg("a", "Co-authored-by: Iago Porto <iago@example.com>"), msg("b", "Co-authored-by: x <1+iagoporto@users.noreply.github.com>")],
      self,
    );
    expect(s.companions).toEqual([]);
  });

  it("is empty when nobody co-authored anything", () => {
    expect(findCompanions(["one", "two"], self)).toEqual({ scanned: 2, agentCommits: 0, companions: [] });
  });
});
