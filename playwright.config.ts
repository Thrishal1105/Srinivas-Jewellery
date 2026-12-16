import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  workers: 2,
  retries: 0,
  use: {
    baseURL: "http://localhost:3100",
    channel: process.env.CI ? undefined : process.env.PLAYWRIGHT_CHANNEL || "msedge",
    headless: true,
    trace: "off",
  },
  webServer: {
    command: "npx next start -H localhost -p 3100",
    port: 3100,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
