import { describe, it, expect } from "vitest";
import {
  gaps,
  evaluate,
  resumeAnalysis,
  initial,
  report,
  roles,
  question,
} from "../src/domain";
describe("career logic", () => {
  it("matches skills case insensitively and bounds scores", () => {
    expect(gaps(roles[0], ["html", "css"]).score).toBe(25);
    expect(gaps(roles[0], []).score).toBe(0);
  });
  it("does not award unearned readiness", () =>
    expect(report(initial).overall).toBe(10));
  it("identifies resume gaps without claiming ATS accuracy", () => {
    const a = resumeAnalysis(
      "Education and projects: JavaScript React Git portfolio 30% improvement",
      "React SQL",
      roles[0],
    );
    expect(a.found).toContain("React");
    expect(a.missing.map((s) => s.toLowerCase())).toContain("sql");
    expect(a.notice).toContain("not an official");
    expect(a.score).toBeLessThanOrEqual(100);
  });
  it("rewards example tradeoffs and testing", () => {
    expect(evaluate("A short definition").score).toBeLessThan(
      evaluate(
        "In my project I built an example, considered trade-offs and test correctness.",
      ).score,
    );
    expect(evaluate("word ".repeat(1000)).score).toBeLessThanOrEqual(100);
  });
  it("supports every role and HR questions", () => {
    for (const role of roles)
      expect(question(role, "Technical", 0, "Advanced")).toContain(
        role.toLowerCase(),
      );
    expect(question(roles[0], "HR", 0, "Beginner")).toContain("project");
  });
});
