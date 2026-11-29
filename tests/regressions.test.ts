import { it, expect } from "vitest";
import { resumeAnalysis, learningStreak, type Entry } from "../src/domain";
it("does not mistake JavaScript for Java or double-count case variants", () => {
  const r = resumeAnalysis(
    "JavaScript React projects education GitHub 30%",
    "React react Java",
    "Java developer",
  );
  expect(r.found).not.toContain("Java");
  expect(r.missing).toContain("Java");
  expect(r.found.filter((s) => s.toLowerCase() === "react")).toHaveLength(1);
});
it("counts consecutive learning days and tolerates a one-day gap", () => {
  const entries = [
    "2026-11-29T12:00:00",
    "2026-11-28T12:00:00",
    "2026-11-26T12:00:00",
  ].map((date) => ({ kind: "Skills", score: 0, date, detail: "" }) as Entry);
  expect(learningStreak(entries, new Date("2026-11-29T14:00:00"))).toBe(2);
  expect(learningStreak(entries, new Date("2026-12-01T14:00:00"))).toBe(0);
});
