import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { signIn } from "./helpers";
test("session expiry clears private text before another account signs in", async ({
  page,
}) => {
  await signIn(page);
  await page
    .getByRole("button", { name: "Resume studio", exact: true })
    .click();
  await page
    .getByLabel("Resume text", { exact: true })
    .fill("Private previous account resume");
  await page.request.post("/api/logout");
  await page.getByRole("button", { name: "Skill gaps", exact: true }).click();
  // The 401 immediately unmounts this checkbox; do not wait for its checked state.
  await page.getByLabel("React", { exact: true }).click();
  await expect(page.getByRole("button", { name: "Get started" })).toBeVisible();
  await signIn(page);
  await page
    .getByRole("button", { name: "Resume studio", exact: true })
    .click();
  await expect(page.getByLabel("Resume text", { exact: true })).toHaveValue("");
});
test("anonymous visitors cannot enter a workspace; signup persists a real session", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Explore demo" })).toHaveCount(
    0,
  );
  await expect(
    page.getByRole("button", { name: "Skill gaps", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Get started" }).click();
  await page
    .getByRole("button", { name: "New here? Create an account" })
    .click();
  await page.getByLabel("Full name", { exact: true }).fill("Taylor");
  await page
    .getByLabel("Email", { exact: true })
    .fill(`ui-${randomUUID()}@example.test`);
  await page
    .getByLabel("Password", { exact: true })
    .fill("test-only-password-12345");
  await page
    .getByRole("button", { name: "Create account", exact: true })
    .click();
  await expect(
    page.getByRole("heading", {
      name: "Let's build your next chapter, Taylor.",
    }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", {
      name: "Let's build your next chapter, Taylor.",
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page.getByRole("button", { name: "Get started" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Get started" })).toBeVisible();
  expect((await page.request.get("/api/progress")).status()).toBe(401);
});
test("save failures are visible and retry persists progress", async ({
  page,
}) => {
  await signIn(page);
  await page.getByRole("button", { name: "Skill gaps", exact: true }).click();
  let fail = true;
  await page.route("**/api/progress", (route) =>
    route.request().method() === "PUT" && fail
      ? route.fulfill({
          status: 503,
          contentType: "application/json",
          body: JSON.stringify({ error: "Temporary connection failure" }),
        })
      : route.continue(),
  );
  await page.getByLabel("React", { exact: true }).check();
  await expect(page.getByRole("alert")).toContainText(
    "Temporary connection failure",
  );
  await expect(page.getByText("Save failed", { exact: true })).toBeVisible();
  fail = false;
  await page.getByRole("button", { name: "Retry save" }).click();
  await expect(page.getByText("Progress saved", { exact: true })).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Skill gaps", exact: true }).click();
  await expect(page.getByLabel("React", { exact: true })).toBeChecked();
});
test("providers unavailable without configuration; no fake OTP or account is created", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Get started" }).click();
  await expect(
    page.getByRole("button", { name: "Continue with Google" }),
  ).toBeDisabled();
  await expect(
    page.getByRole("button", { name: "Continue with phone number" }),
  ).toBeDisabled();
  await expect(
    page.getByText(
      "Phone verification is unavailable while SMS billing is disabled.",
    ),
  ).toBeVisible();
});

test("another device cannot overwrite newer saved progress", async ({
  page,
  browser,
}) => {
  const credentials = await signIn(page);
  const secondContext = await browser.newContext();
  try {
    expect(
      (
        await secondContext.request.post(
          "http://127.0.0.1:5174/api/auth/login",
          { data: credentials },
        )
      ).status(),
    ).toBe(200);
    const second = await secondContext.newPage();
    await second.goto("http://127.0.0.1:5174/");
    await expect(
      second.getByRole("heading", {
        name: "Let's build your next chapter, Alex.",
      }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Skill gaps", exact: true }).click();
    await second
      .getByRole("button", { name: "Skill gaps", exact: true })
      .click();
    await page.getByLabel("React", { exact: true }).check();
    await expect(
      page.getByText("Progress saved", { exact: true }),
    ).toBeVisible();
    await second.getByLabel("TypeScript", { exact: true }).check();
    await expect(second.getByRole("alert")).toContainText(
      "Progress changed on another device",
    );
    expect(
      (
        await secondContext.request.get("http://127.0.0.1:5174/api/progress")
      ).ok(),
    ).toBe(true);
    second.once("dialog", (dialog) => dialog.accept());
    await second.getByRole("button", { name: "Reload saved progress" }).click();
    await expect(second.getByLabel("React", { exact: true })).toBeChecked();
    await expect(
      second.getByLabel("TypeScript", { exact: true }),
    ).not.toBeChecked();
  } finally {
    await secondContext.close();
  }
});

