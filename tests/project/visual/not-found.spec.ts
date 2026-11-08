import { test, expect } from "@playwright/test";
import { waitForVisualStability } from "../../utils/stability";

test.describe.configure({ timeout: 60_000 });

test("not found — visual @visual", async ({ page }) => {
  await page.goto("/missing-page");
  await waitForVisualStability(page);

  await expect(page.locator("main")).toHaveScreenshot("not-found.png", {
    maxDiffPixelRatio: 0.001,
    timeout: 30_000,
  });
});
