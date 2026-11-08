import { test, expect } from "@playwright/test";
import { waitForVisualStability } from "../../utils/stability";

test.describe.configure({ timeout: 180_000 });

test("global page — visual @visual", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);

  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = "auto";

    for (const image of Array.from(document.images)) {
      image.loading = "eager";
    }

    const step = window.innerHeight;

    for (let offset = 0; offset < document.body.scrollHeight; offset += step) {
      window.scrollTo(0, offset);
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    window.scrollTo(0, 0);
  });

  await page.waitForFunction(() =>
    Array.from(document.images).every(
      (image) => image.complete && image.naturalWidth > 0,
    ),
  );
  await waitForVisualStability(page);

  await expect(page.locator('[data-testid="page-shell"]')).toHaveScreenshot(
    "global.png",
    {
      maxDiffPixelRatio: 0.002,
      animations: "disabled",
      timeout: 120_000,
    },
  );
});
