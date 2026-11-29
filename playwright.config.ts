import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/e2e",
  expect: { timeout: 15000 },
  use: {
    channel: process.env.CI ? undefined : "msedge",
    baseURL: "http://127.0.0.1:5173",
  },
  webServer: {
    command: "npm run dev",
    url: "http://127.0.0.1:5173",
    reuseExistingServer: true,
  },
});
