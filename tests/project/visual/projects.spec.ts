import { test, expect } from "@playwright/test";
import { waitForVisualStability } from "../../utils/stability";

// The section is captured across three viewports; give the stitched element
// screenshot enough headroom for the tablet run to settle under machine load.
test.describe.configure({ timeout: 150_000 });

/**
 * Visual snapshot for the Projects slice.
 *
 * The capture is taken against the production preview, with the fixed header
 * hidden so page chrome does not leak into the stitched section image. It runs
 * through the desktop, tablet and mobile Playwright projects, giving the slice
 * one committed reference per breakpoint.
 */
test("projects — visual @visual", async ({ page }) => {
  await page.goto("/");
  await page.addStyleTag({
    content: `
      #header { visibility: hidden !important; }
      html { scroll-behavior: auto !important; }
    `,
  });
  await page.locator("#projects").scrollIntoViewIfNeeded();
  await waitForVisualStability(page);
  await expect(page.locator("#projects")).toHaveScreenshot("projects.png", {
    maxDiffPixelRatio: 0.001,
    timeout: 90_000,
  });
});
