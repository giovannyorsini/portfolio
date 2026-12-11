import { defineConfig, devices } from "@playwright/test";
import { CONTACT_ENV } from "./tests/contact";
import { APP_PORT, APP_URL } from "./tests/urls";

const reuse = !process.env.CI;
const ENGINES = [
  ["chromium", "Desktop Chrome"],
  ["webkit", "Desktop Safari"],
  ["firefox", "Desktop Firefox"],
] as const;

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
      env: CONTACT_ENV,
      timeout: 240_000,
    },
  ],
  projects: [
    ...ENGINES.map(([engine, device]) => ({
      name: `e2e-${engine}`,
      testDir: "tests/e2e",
      use: { ...devices[device] },
    })),
  ],
});
