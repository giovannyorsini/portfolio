import { defineConfig, devices } from "@playwright/test";

const APP_PORT = 3100;
const reuse = !process.env.CI;

export const APP_URL = `http://localhost:${APP_PORT}`;

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL: APP_URL, trace: "retain-on-failure" },
  webServer: [
    {
      command: `pnpm build && pnpm start -p ${APP_PORT}`,
      url: APP_URL + "/pt-br",
      reuseExistingServer: reuse,
      timeout: 240_000,
    },
  ],
  projects: [
    { name: "e2e-chromium", testDir: "tests/e2e", use: { ...devices["Desktop Chrome"] } },
    { name: "e2e-webkit", testDir: "tests/e2e", use: { ...devices["Desktop Safari"] } },
    { name: "e2e-firefox", testDir: "tests/e2e", use: { ...devices["Desktop Firefox"] } },
  ],
});
