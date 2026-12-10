import type { Page } from "@playwright/test";

export async function waitForFonts(page: Page): Promise<void> {
  await page.evaluate(() =>
    Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 3000)),
    ]),
  );
}

export async function waitForVisualStability(page: Page): Promise<void> {
  await waitForFonts(page);

  await page.waitForFunction(() => {
    return Array.from(document.images)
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
    void 0;
  }

  await page.evaluate(async () => {
    await Promise.all(
      Array.from(document.images)
        .filter((image) => image.complete && image.naturalWidth > 0)
        .map((image) => image.decode().catch(() => undefined)),
    );

    window.scrollTo(0, Math.round(window.scrollY));

    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    });
  });
}
