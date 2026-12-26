import fs from "node:fs";
import { defineConfig, devices } from "@playwright/test";

const hasSystemChrome = fs.existsSync(
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
);

export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  fullyParallel: false,
  timeout: 120000,
  expect: {
    timeout: 15000,
  },
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:3100",
    viewport: { width: 1440, height: 900 },
    actionTimeout: 20000,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        ...(hasSystemChrome ? { channel: "chrome" } : { channel: "msedge" }),
        viewport: { width: 1440, height: 900 },
      },
    },
  ],
  webServer: {
    command: "node ./node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3100",
    port: 3100,
    reuseExistingServer: false,
    timeout: 120000,
    stdout: "pipe",
    stderr: "pipe",
  },
});
