import net from "node:net";
import { defineConfig } from "@playwright/test";

net.setDefaultAutoSelectFamilyAttemptTimeout(5000);

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  workers: 1,
  retries: 0,
  use: {
    baseURL: "http://localhost:3100",
    channel: process.env.CI ? undefined : process.env.PLAYWRIGHT_CHANNEL || "msedge",
    headless: true,
    trace: "off",
  },
  webServer: {
    command:
      "node --network-family-autoselection-attempt-timeout=5000 node_modules/next/dist/bin/next start -H localhost -p 3100",
    port: 3100,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
