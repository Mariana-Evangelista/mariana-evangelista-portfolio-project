import { test, expect } from "@playwright/test";
import { waitForVisualStability } from "../../utils/stability";

/**
 * Visual snapshot for the footer slice.
 *
 * The capture is taken against the production preview with the fixed header
 * hidden, so page chrome does not leak into the image. The same spec runs for
 * the desktop, tablet, and mobile projects, giving the footer one committed
 * reference per breakpoint.
 */
// The torn-paper filters rasterise slowly at the tablet scale factor, and the
// capture competes with the other slices' turbulence filters for the same
// workers, so the default 30s test budget is not enough.
test.describe.configure({ timeout: 120_000 });

test("footer — visual @visual", async ({ page }) => {
  await page.goto("/");
  await page.addStyleTag({
    content: `
      #header { visibility: hidden !important; }
      html { scroll-behavior: auto !important; }
    `,
  });
  await page.locator("#footer").scrollIntoViewIfNeeded();
  await waitForVisualStability(page);
  await expect(page.locator("#footer")).toHaveScreenshot("footer.png", {
    maxDiffPixelRatio: 0.001,
    timeout: 90_000,
  });
});
