import { test, expect } from "@playwright/test";
import { waitForVisualStability } from "../../utils/stability";

test.describe.configure({ timeout: 150_000 });

test("services — visual @visual", async ({ page }) => {
  await page.goto("/");

  await page.addStyleTag({
    content: "#header { visibility: hidden !important; }",
  });
  await page.locator("#services").scrollIntoViewIfNeeded();
  await waitForVisualStability(page);

  await expect(page.locator("#services")).toHaveScreenshot("services.png", {
    maxDiffPixelRatio: 0.001,
    timeout: 90_000,
  });
});
