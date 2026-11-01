import { test, expect } from "@playwright/test";
import { waitForVisualStability } from "../../utils/stability";

test("homepage — visual @visual", async ({ page }) => {
  await page.goto("/");
  await waitForVisualStability(page);
  // A 2% tolerance lets the whole fixed header disappear and still pass, so
  // the visual contract uses a much tighter budget here.
  await expect(page).toHaveScreenshot("homepage.png", {
    maxDiffPixelRatio: 0.001,
  });
});
