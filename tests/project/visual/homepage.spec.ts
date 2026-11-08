import { test, expect } from "@playwright/test";
import { waitForVisualStability } from "../../utils/stability";

test.describe.configure({ timeout: 120_000 });

test("homepage — visual @visual", async ({ page }) => {
  await page.goto("/");
  await waitForVisualStability(page);

  await expect(page).toHaveScreenshot("homepage.png", {
    maxDiffPixelRatio: 0.001,

    timeout: 60_000,
  });
});
