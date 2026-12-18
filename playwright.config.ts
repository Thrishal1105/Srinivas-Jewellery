import net from "node:net";
import { defineConfig, devices } from "@playwright/test";

net.setDefaultAutoSelectFamilyAttemptTimeout(5000);

const includeAllBrowsers = process.env.PLAYWRIGHT_ALL_BROWSERS === "1";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  workers: 1,
  retries: 0,
  use: {
    baseURL: "http://localhost:3100",
    headless: true,
    trace: "off",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        channel: process.env.CI
          ? undefined
          : process.env.PLAYWRIGHT_CHANNEL || "msedge",
      },
    },
    ...(includeAllBrowsers
      ? [
          {
            name: "firefox",
            use: { ...devices["Desktop Firefox"] },
          },
          {
            name: "webkit",
            use: { ...devices["Desktop Safari"] },
          },
        ]
      : []),
  ],
  webServer: {
    command:
      "node --network-family-autoselection-attempt-timeout=5000 node_modules/next/dist/bin/next start -H localhost -p 3100",
    port: 3100,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
