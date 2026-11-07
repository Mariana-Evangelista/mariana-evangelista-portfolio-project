import { test, expect } from "@playwright/test";
import { waitForVisualStability } from "../../utils/stability";

// The tablet viewport rasterises the hero's torn-paper filters, so the capture
// needs a budget beyond the 30s default when the suite runs in parallel.
test.describe.configure({ timeout: 120_000 });

test("homepage — visual @visual", async ({ page }) => {
  await page.goto("/");
  await waitForVisualStability(page);
  // A 2% tolerance lets the whole fixed header disappear and still pass, so
  // the visual contract uses a much tighter budget here.
  await expect(page).toHaveScreenshot("homepage.png", {
    maxDiffPixelRatio: 0.001,
    // The tablet viewport rasterises the hero's torn-paper filters, which can
    // exceed the 5s default capture budget on a loaded machine.
    timeout: 60_000,
  });
});
