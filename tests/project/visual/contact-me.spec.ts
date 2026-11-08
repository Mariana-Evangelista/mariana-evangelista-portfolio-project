import { test, expect } from "@playwright/test";
import { waitForVisualStability } from "../../utils/stability";

test.describe.configure({ timeout: 120_000 });

test("contact me — visual @visual", async ({ page }) => {
  await page.goto("/");
  await page.addStyleTag({
    content: `
      #header { visibility: hidden !important; }
      html { scroll-behavior: auto !important; }
    `,
  });
  await page.locator("#contact-me").scrollIntoViewIfNeeded();
  await waitForVisualStability(page);
  await expect(page.locator("#contact-me")).toHaveScreenshot("contact-me.png", {
    maxDiffPixelRatio: 0.001,
    timeout: 90_000,
  });
});
