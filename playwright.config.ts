import { defineConfig } from "@playwright/test";

/**
 * Browser checks, run against a production build in preview mode:
 *   npx next build && npx playwright test
 * The second server shows what a signed-out visitor sees.
 */
export default defineConfig({
  testDir: "e2e",
  outputDir: "test-results",
  timeout: 45_000,
  workers: 3,
  reporter: "line",
  use: { baseURL: "http://localhost:3100", browserName: "chromium" },
  webServer: [
    { command: "npx next start -p 3100", port: 3100, reuseExistingServer: false },
    {
      command: "npx next start -p 3101",
      port: 3101,
      reuseExistingServer: false,
      env: { PREVIEW_SIGNED_OUT: "1" },
    },
  ],
});
