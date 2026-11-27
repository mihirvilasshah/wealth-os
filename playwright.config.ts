import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: 0,
  expect: { timeout: 10000 },
  timeout: 30000,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:3000",
    ...devices["Desktop Edge"],
    channel: "msedge",
    actionTimeout: 15000,
    trace: "off",
    screenshot: "off"
  },
  webServer: {
    command: "npm run start",
    url: "http://127.0.0.1:3000/login",
    reuseExistingServer: false,
    timeout: 60000
  }
});
