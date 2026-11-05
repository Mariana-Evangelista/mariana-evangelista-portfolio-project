import { test, expect } from "@playwright/test";
import { waitForVisualStability } from "../../utils/stability";

// The section can be taller than the phone viewport, so give the stitched
// capture more headroom than the default 5s.
test.describe.configure({ timeout: 60_000 });

test("about me — visual @visual", async ({ page }) => {
  await page.goto("/");
  // The fixed header is page chrome, not part of the About slice. Hide it so a
  // stitched capture never paints it over the section.
  await page.addStyleTag({
    content: "#header { visibility: hidden !important; }",
  });
  await page.locator("#about-me").scrollIntoViewIfNeeded();
  await waitForVisualStability(page);
  await expect(page.locator("#about-me")).toHaveScreenshot("about-me.png", {
    maxDiffPixelRatio: 0.001,
    timeout: 30_000,
  });
});
