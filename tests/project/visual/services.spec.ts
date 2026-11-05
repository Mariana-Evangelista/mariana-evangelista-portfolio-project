import { test, expect } from "@playwright/test";
import { waitForVisualStability } from "../../utils/stability";

// The nested SVG turbulence filters are slow to rasterise at the tablet device
// scale factor, and capture speed varies with machine load, so the visual
// capture keeps generous headroom beyond the default.
test.describe.configure({ timeout: 150_000 });

test("services — visual @visual", async ({ page }) => {
  await page.goto("/");
  // The fixed header is page chrome, not part of the services slice. It would
  // otherwise appear in the stitched capture when the section is taller than
  // the viewport on phones.
  await page.addStyleTag({
    content: "#header { visibility: hidden !important; }",
  });
  await page.locator("#services").scrollIntoViewIfNeeded();
  await waitForVisualStability(page);
  // The nested turbulence filters are expensive to rasterise at the tablet
  // device scale factor, so give the capture more than the default 5s. The
  // seeds are fixed, so the torn edges still render identically between runs.
  await expect(page.locator("#services")).toHaveScreenshot("services.png", {
    maxDiffPixelRatio: 0.001,
    timeout: 90_000,
  });
});
