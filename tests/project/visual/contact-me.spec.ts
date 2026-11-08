import { test, expect } from "@playwright/test";
import { waitForVisualStability } from "../../utils/stability";
import { prepareVisualPage } from "../../utils/visual";

test.describe.configure({ timeout: 120_000 });

test("contact me — visual @visual", async ({ page }) => {
  await page.goto("/");
  await prepareVisualPage(page, { disableScroll: true });

  await page.locator("#contact-me").scrollIntoViewIfNeeded();
  await waitForVisualStability(page);
  await expect(page.locator("#contact-me")).toHaveScreenshot("contact-me.png", {
    maxDiffPixelRatio: 0.001,
    timeout: 90_000,
  });
});
