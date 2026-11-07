import { test, expect } from "@playwright/test";
import { waitForVisualStability } from "../../utils/stability";

/**
 * Whole-page visual snapshot for the global verification pass (task 10.2).
 *
 * The slice snapshots check each section in isolation; this capture locks the
 * assembled page — header seams, section rhythm, torn-paper transitions, and
 * footer — at the same desktop, tablet, and mobile projects the rest of the
 * suite uses. The screenshot targets the page shell so the fixed header is
 * painted once at the top instead of being stitched into every viewport.
 */
test.describe.configure({ timeout: 180_000 });

test("global page — visual @visual", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);

  // Walk the document once so every lazy image below the fold is decoded before
  // the full-height capture starts. A tall element screenshot does not scroll
  // the viewport the way a human would, so lazy images would otherwise stay
  // blank in the stitched capture.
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
