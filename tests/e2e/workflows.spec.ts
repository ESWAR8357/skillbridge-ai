import { test, expect } from "@playwright/test";
import path from "node:path";
test("resume analysis, roadmap persistence and report export", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Explore demo" }).click();
  await page
    .getByRole("button", { name: "Resume studio", exact: true })
    .click();
  await page
    .getByLabel("Resume text", { exact: true })
    .fill(
      "Education: computer science. Projects: Built React and JavaScript applications with CSS and HTML. GitHub portfolio improved load speed 30%.",
    );
  await page.getByRole("button", { name: "Analyze resume" }).click();
  await expect(
    page.getByText(
      "Estimated compatibility, not an official employer ATS score.",
      { exact: false },
    ),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Learning roadmap", exact: true })
    .click();
  await page.getByLabel("HTML", { exact: true }).check();
  await expect(page.getByText("1 of 8 milestones completed")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Explore demo" }).click();
  await page
    .getByRole("button", { name: "Learning roadmap", exact: true })
    .click();
  await expect(page.getByLabel("HTML", { exact: true })).toBeChecked();
  await page
    .getByRole("button", { name: "Readiness report", exact: true })
    .click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export report" }).click();
  expect((await download).suggestedFilename()).toBe(
    "skillbridge-readiness.json",
  );
});
test("practice filters, explanation and empty state", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Explore demo" }).click();
  await page.getByRole("button", { name: "Practice lab", exact: true }).click();
  await page
    .getByRole("combobox", { name: "Topic", exact: true })
    .selectOption("React");
  await page.getByRole("button", { name: "C Stable record ID" }).click();
  await expect(page.getByText("Nicely done.")).toBeVisible();
  await expect(
    page.getByText(
      "A stable ID preserves component identity across reorderings.",
    ),
  ).toBeVisible();
  await page
    .getByRole("combobox", { name: "Difficulty", exact: true })
    .selectOption("Advanced");
  await expect(
    page.getByText("No questions match these filters.", { exact: false }),
  ).toBeVisible();
});
test("desktop dashboard screenshot and theme", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.goto("/");
  await page.getByRole("button", { name: "Explore demo" }).click();
  await expect(
    page.getByRole("heading", { name: "Your readiness breakdown" }),
  ).toBeVisible();
  await page.screenshot({
    path: path.resolve("docs/codex-evidence/screenshots/dashboard.png"),
    fullPage: true,
  });
  await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(page.locator(".app")).toHaveClass("app dark");
  await page.screenshot({
    path: path.resolve("docs/codex-evidence/screenshots/dark.png"),
    fullPage: true,
  });
});
test("mobile navigation and no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Explore demo" }).click();
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  await page.getByRole("button", { name: "Skill gaps", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Your opportunity map" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: path.resolve("docs/codex-evidence/screenshots/mobile.png"),
    fullPage: true,
  });
});
