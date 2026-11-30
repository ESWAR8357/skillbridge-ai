import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/e2e",
  expect: { timeout: 15000 },
  use: {
    channel: process.env.CI ? undefined : "msedge",
    baseURL: "http://127.0.0.1:5174",
  },
  webServer: [
    {
      command: "npm run test:server",
      url: "http://127.0.0.1:3101/api/health",
      reuseExistingServer: !process.env.CI,
      timeout: 180000,
    },
    {
      command: "npm run dev -- --port 5174 --strictPort",
      url: "http://127.0.0.1:5174",
      env: { SKILLBRIDGE_API_URL: "http://127.0.0.1:3101" },
      reuseExistingServer: !process.env.CI,
    },
  ],
});
