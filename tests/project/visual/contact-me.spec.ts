import { test, expect } from "@playwright/test";
import { waitForVisualStability } from "../../utils/stability";

// The section can be taller than the phone viewport, and the two SVGs carry
// embedded bitmaps that take a moment to decode, so give the stitched capture
// more headroom than the default.
test.describe.configure({ timeout: 120_000 });

/**
 * Visual snapshot for the Contact Me slice.
 *
 * The capture is taken against the production preview, with the fixed header
 * hidden so page chrome does not leak into the stitched section image. It runs
 * through the desktop, tablet and mobile projects, giving the slice one
 * committed reference per breakpoint.
 */
test("contact me — visual @visual", async ({ page }) => {
  await page.goto("/");
  await page.addStyleTag({
    content: `
      #header { visibility: hidden !important; }
      html { scroll-behavior: auto !important; }
    `,
  });
  await page.locator("#contact-me").scrollIntoViewIfNeeded();
  await waitForVisualStability(page);
  await expect(page.locator("#contact-me")).toHaveScreenshot("contact-me.png", {
    maxDiffPixelRatio: 0.001,
    timeout: 90_000,
  });
});
