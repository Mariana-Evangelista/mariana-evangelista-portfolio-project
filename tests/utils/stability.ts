
import type { Page } from "@playwright/test";


export async function waitForVisualStability(page: Page): Promise<void> {

  await page.evaluate(() => document.fonts.ready);


  await page.waitForFunction(() => {
    return Array.from(document.images)
      // Lazy images outside the viewport (and images hidden by a breakpoint)
      // never load, so only the ones the viewport screenshot can show need to
      // be complete before the snapshot is taken.
      .filter((img) => {
        if (getComputedStyle(img).display === "none") {
          return false;
        }

        const { top, bottom } = img.getBoundingClientRect();

        return bottom > 0 && top < window.innerHeight;
      })
      .every((img) => img.complete && img.naturalWidth > 0);
  });

  try {
    await page.waitForLoadState("networkidle", { timeout: 5000 });
  } catch {
    void 0
  }
}