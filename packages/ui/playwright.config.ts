import { defineConfig, devices } from "@playwright/test";

// macOS WebKit follows the system "Tab highlights each item" preference, so
// Tab-driven specs are skipped there; Linux WebKit (CI) runs them normally.
const isMac = process.platform === "darwin";

const webkitIgnores = [
  "**/visual.spec.ts",
  "**/motion.spec.ts",
  ...(isMac ? ["**/focus.spec.ts", "**/keyboard.spec.ts", "**/responsive.spec.ts"] : []),
];

export default defineConfig({
  testDir: "./tests/browser",
  testMatch: "**/*.spec.ts",
  // Platform-agnostic snapshot names; pixel tolerance absorbs font rasterization.
  snapshotPathTemplate: "{testDir}/__screenshots__/{arg}{-projectName}{ext}",
  timeout: 30_000,
  expect: {
    timeout: 5_000,
    toHaveScreenshot: {
      maxDiffPixelRatio: 0.05,
      threshold: 0.2,
    },
  },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:4173",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
      testIgnore: ["**/motion.spec.ts"],
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
      testIgnore: ["**/visual.spec.ts", "**/motion.spec.ts"],
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
      testIgnore: webkitIgnores,
    },
    {
      name: "chromium-reduced-motion",
      use: { ...devices["Desktop Chrome"], reducedMotion: "reduce" },
      testMatch: "**/motion.spec.ts",
    },
  ],
  webServer: {
    command: "./node_modules/.bin/vite --config tests/browser/vite.config.ts",
    url: "http://127.0.0.1:4173/tests/browser/fixture/",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
