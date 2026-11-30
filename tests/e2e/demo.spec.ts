import { signIn } from "./helpers";
import { test, expect } from "@playwright/test";
test("authenticated skill assessment and interview", async ({ page }) => {
  await signIn(page);
  await expect(
    page.getByText("Let's build your next chapter, Alex."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Skill gaps", exact: true }).click();
  await page.getByLabel("TypeScript", { exact: true }).check();
  await page.getByRole("button", { name: "Save assessment" }).click();
  await expect(page.getByRole("status")).toContainText("Saving");
  await page
    .getByRole("button", { name: "Mock interview", exact: true })
    .first()
    .click();
  await page
    .getByRole("textbox", { name: "Your answer", exact: true })
    .fill(
      "In my project I built an example and considered alternative trade-offs. I used a test to verify correctness.",
    );
  await page.getByRole("button", { name: "Evaluate answer" }).click();
  await expect(page.getByText("What worked")).toBeVisible();
});
