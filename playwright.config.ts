import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end + accessibility tests.
 *  - Runs against `next dev` (NODE_ENV=development) so the lead action's local fallback accepts
 *    submissions without Supabase keys.
 *  - Locally you can reuse an installed browser instead of downloading one:
 *      PW_CHANNEL=msedge npm run test:e2e      (or chrome)
 *    In CI run `npx playwright install --with-deps chromium` first.
 */
export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:3100",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run dev -- --port 3100",
    url: "http://localhost:3100/nl",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], channel: process.env.PW_CHANNEL || undefined },
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"], channel: process.env.PW_CHANNEL || undefined },
    },
  ],
});
