import { defineConfig, devices } from "@playwright/test";

const webkitFontArgs = {
  launchOptions: {
    args: [
      "--font-render-hinting=none",
      "--disable-font-subpixel-positioning",
      "--disable-lcd-text",
    ],
  },
};

/*
 * The tablet project uses WebKit for the local Windows visual baselines, but
 * CI runs the same viewport with Chromium to avoid WebKit timeouts on shared
 * Linux runners. The visual suite still uses WebKit locally.
 */
const tabletLaunchOptions = process.env.CI ? {} : webkitFontArgs;

export default defineConfig({
  testDir: "./tests/project",
  testMatch: /.*\.spec\.ts$/,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,

  workers: 2,
  reporter: [["html"], ["list"]],

  expect: {
    toHaveScreenshot: {
      maxDiffPixelRatio: 0.02,
      animations: "disabled",
    },
  },

  use: {
    baseURL: "http://localhost:4321",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },

  projects: [
    {
      name: "desktop",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 1024 },
        launchOptions: {
          args: [
            "--font-render-hinting=none",
            "--disable-font-subpixel-positioning",
            "--disable-lcd-text",
          ],
        },
      },
    },
    {
      name: "tablet",
      use: {
        ...devices["iPad (gen 7)"],
        ...(process.env.CI ? { browserName: "chromium" } : {}),
        viewport: { width: 768, height: 1024 },
        ...tabletLaunchOptions,
      },
    },
    {
      name: "mobile",
      use: {
        ...devices["Pixel 5"] ,
        viewport: { width: 375, height: 812 },
        launchOptions: {
          args: [
            "--font-render-hinting=none",
            "--disable-font-subpixel-positioning",
            "--disable-lcd-text",
          ],
        },
      },
    },
  ],
  webServer: {
    command: "npm run preview",
    url: "http://localhost:4321",
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
  },
});
