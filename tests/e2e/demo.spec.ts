import { test, expect } from "@playwright/test";
test("demo skill assessment and interview", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Explore demo" }).click();
  await expect(
    page.getByText("Let's build your next chapter, Alex."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Skill gaps", exact: true }).click();
  await page.getByLabel("TypeScript", { exact: true }).check();
  await page.getByRole("button", { name: "Save assessment" }).click();
  await expect(page.getByRole("status")).toContainText("saved");
  await page
    .getByRole("button", { name: "Mock interview", exact: true })
    .first()
    .click();
  await page
    .getByLabel("Your answer")
    .fill(
      "In my project I built an example and considered alternative trade-offs. I used a test to verify correctness.",
    );
  await page.getByRole("button", { name: "Evaluate answer" }).click();
  await expect(page.getByText("What worked")).toBeVisible();
});
