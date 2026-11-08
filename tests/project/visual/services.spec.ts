import { test, expect } from "@playwright/test";
import { gotoPage } from "../../utils/navigation";
import { waitForVisualStability } from "../../utils/stability";
import { prepareVisualPage } from "../../utils/visual";

test.describe.configure({ timeout: 150_000 });

test("services — visual @visual", async ({ page }) => {
  await gotoPage(page);
  await prepareVisualPage(page);

  await page.locator("#services").scrollIntoViewIfNeeded();
  await waitForVisualStability(page);

  await expect(page.locator("#services")).toHaveScreenshot("services.png", {
    maxDiffPixelRatio: 0.001,
    timeout: 90_000,
  });
});
