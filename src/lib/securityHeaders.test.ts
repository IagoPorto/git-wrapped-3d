import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SECURITY_HEADERS } from "./securityHeaders";

describe("public/_headers", () => {
  it("matches SECURITY_HEADERS so static and dynamic pages are protected alike", () => {
    const file = readFileSync(new URL("../../public/_headers", import.meta.url), "utf8");
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) expect(file).toContain(`  ${k}: ${v}\n`);
  });
  it("never allows unsafe-eval or inline scripts", () => {
    const csp = SECURITY_HEADERS["Content-Security-Policy"];
    expect(csp).not.toContain("unsafe-eval");
    expect(csp).toMatch(/script-src 'self'(;|$)/);
  });
});
