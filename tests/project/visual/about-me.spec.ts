import { test, expect } from "@playwright/test";
import { waitForVisualStability } from "../../utils/stability";
import { prepareVisualPage } from "../../utils/visual";

test.describe.configure({ timeout: 60_000 });

test("about me — visual @visual", async ({ page }) => {
  await page.goto("/");
  await prepareVisualPage(page);

  await page.locator("#about-me").scrollIntoViewIfNeeded();
  await waitForVisualStability(page);
  await expect(page.locator("#about-me")).toHaveScreenshot("about-me.png", {
    maxDiffPixelRatio: 0.001,
    timeout: 30_000,
  });
});
