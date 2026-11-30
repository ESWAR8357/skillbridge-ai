import type { Page } from "@playwright/test";
import { expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
export async function signIn(page: Page) {
  const email = `e2e-${randomUUID()}@example.test`;
  const response = await page.request.post("/api/auth/register", {
    data: {
      name: "Alex",
      email,
      password: "test-only-password-12345",
    },
  });
  expect(response.status()).toBe(201);
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Let's build your next chapter, Alex." }),
  ).toBeVisible();
  return { email, password: "test-only-password-12345" };
}
