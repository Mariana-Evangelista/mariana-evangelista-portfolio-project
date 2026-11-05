import { test, expect } from "@playwright/test";

/**
 * Hero responsive contract (task 4.1).
 *
 * The visual snapshots cover 375px, 768px, and 1440px in the default locale.
 * This spec widens the net: small foldables (280px), the `sm` range where the
 * action pair sits in a row, both locales, and the `md`/`xl` transitions.
 *
 * It guards the two failures that are invisible in the committed snapshots:
 * - the hero headline outgrowing the section and being clipped below 320px;
 * - the coffee sketch pushed off-screen by the longer pt-BR action labels.
 *
 * It also guards the action pair: below `sm` the buttons stack and the
 * secondary link hides its arrow; from `sm` the row and arrow return.
 */
const viewports = [
  { width: 280, height: 800 },
  { width: 320, height: 800 },
  { width: 375, height: 812 },
  { width: 640, height: 900 },
  { width: 700, height: 900 },
  { width: 768, height: 1024 },
  { width: 1024, height: 900 },
  { width: 1280, height: 900 },
  { width: 1440, height: 1024 },
];

test.describe("hero responsiveness", () => {
  test("keeps every hero element inside the viewport in both locales", async ({
    page,
  }, testInfo) => {
    // Layout is viewport-driven and identical across the three Playwright
    // projects, so the matrix runs once on desktop instead of three times.
    test.skip(
      testInfo.project.name !== "desktop",
      "The viewport matrix only needs to run once.",
    );

    for (const { width, height } of viewports) {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);

      for (const locale of ["en", "pt-BR"]) {
        if ((await page.locator("html").getAttribute("lang")) !== locale) {
          await page.locator("#language-toggle").click();
          await expect(page.locator("html")).toHaveAttribute("lang", locale);
        }

        const geometry = await page.evaluate(() => {
          const viewportWidth = window.innerWidth;
          const hero = document.querySelector<HTMLElement>("#hero");
          const headline = hero?.querySelector("h1");

          if (!hero || !headline) {
            throw new Error("The hero or its headline is missing.");
          }

          const headlineBox = headline.getBoundingClientRect();
          const clippedDecorations = [...hero.querySelectorAll("img")]
            .filter((image) => getComputedStyle(image).display !== "none")
            .map((image) => ({
              name: image.getAttribute("src")?.split("/").pop() ?? "image",
              box: image.getBoundingClientRect(),
            }))
            .filter(
              ({ box }) => box.left < -0.5 || box.right > viewportWidth + 0.5,
            )
            .map(({ name, box }) => ({
              name,
              left: box.left,
              right: box.right,
            }));

          return {
            documentWidth: document.documentElement.scrollWidth,
            viewportWidth,
            headline: {
              left: headlineBox.left,
              right: headlineBox.right,
            },
            clippedDecorations,
          };
        });

        const label = `${width}px ${locale}`;

        // The section clips overflow, so document-level scroll width alone
        // would hide a headline or decoration that runs past the edge.
        expect(geometry.documentWidth, label).toBeLessThanOrEqual(
          geometry.viewportWidth,
        );
        expect(geometry.headline.left, label).toBeGreaterThanOrEqual(0);
        expect(geometry.headline.right, label).toBeLessThanOrEqual(
          geometry.viewportWidth,
        );
        expect(geometry.clippedDecorations, label).toEqual([]);
      }
    }
  });

  test("hides the secondary arrow while the action pair stacks", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop",
      "The viewport matrix only needs to run once.",
    );

    for (const width of [375, 639, 640, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);

      const secondary = page.locator("#hero-cta + a");
      const arrow = secondary.locator("svg");
      const direction = await page
        .locator("#hero-cta")
        .evaluate(
          (cta) =>
            getComputedStyle(cta.parentElement as HTMLElement).flexDirection,
        );
      const label = `${width}px`;

      if (width < 640) {
        expect(direction, label).toBe("column");
        await expect(arrow, label).toBeHidden();
      } else {
        expect(direction, label).toBe("row");
        await expect(arrow, label).toBeVisible();
      }
    }
  });
});
