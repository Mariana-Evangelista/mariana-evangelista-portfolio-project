import { test, expect } from "@playwright/test";
import { gotoPage } from "../../utils/navigation";
import { waitForVisualStability } from "../../utils/stability";

test.describe.configure({ timeout: 120_000 });

test("homepage — visual @visual", async ({ page }) => {
  await gotoPage(page);
  await waitForVisualStability(page);

  await expect(page).toHaveScreenshot("homepage.png", {
    maxDiffPixelRatio: 0.001,

    timeout: 60_000,
  });
});
