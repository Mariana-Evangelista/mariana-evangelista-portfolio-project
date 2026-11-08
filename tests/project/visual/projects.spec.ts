import { test, expect } from "@playwright/test";
import { waitForVisualStability } from "../../utils/stability";
import { prepareVisualPage } from "../../utils/visual";

test.describe.configure({ timeout: 150_000 });

test("projects — visual @visual", async ({ page }) => {
  await page.goto("/");
  await prepareVisualPage(page, { disableScroll: true });

  await page.locator("#projects").scrollIntoViewIfNeeded();
  await waitForVisualStability(page);
  await expect(page.locator("#projects")).toHaveScreenshot("projects.png", {
    maxDiffPixelRatio: 0.001,
    timeout: 90_000,
  });
});
