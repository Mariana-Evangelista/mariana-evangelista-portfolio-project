import { test, expect } from "@playwright/test";
import { waitForVisualStability } from "../../utils/stability";

test.describe.configure({ timeout: 120_000 });

test("footer — visual @visual", async ({ page }) => {
  await page.goto("/");
  await page.addStyleTag({
    content: `
      #header { visibility: hidden !important; }
      html { scroll-behavior: auto !important; }
    `,
  });
  await page.locator("#footer").scrollIntoViewIfNeeded();
  await waitForVisualStability(page);
  await expect(page.locator("#footer")).toHaveScreenshot("footer.png", {
    maxDiffPixelRatio: 0.001,
    timeout: 90_000,
  });
});
