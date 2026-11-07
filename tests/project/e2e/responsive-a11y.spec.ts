import { test, expect } from "@playwright/test";

/**
 * Global responsive and accessibility contract (task 10.2).
 *
 * The slice tests prove each section in isolation; this spec covers the seams
 * the visitor actually experiences: the page at phone, tablet, and desktop
 * widths, the focus order that starts every keyboard session, and the skip
 * link that has to stay above the fixed header.
 *
 * Layout geometry, focus, and paint order are viewport-driven and identical
 * across the three Playwright projects, so the matrix runs once on desktop.
 */
const viewports = [
  { name: "mobile", width: 375, height: 812 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 1024 },
];

test.describe("responsive and accessibility pass", () => {
  test("keeps the page free of horizontal overflow at every breakpoint", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop",
      "The viewport matrix only needs to run once.",
    );

    for (const { name, width, height } of viewports) {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);

      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));

      expect(metrics.scrollWidth, name).toBeLessThanOrEqual(
        metrics.clientWidth,
      );

      // The canvas stays dark end to end: no white flash behind the page.
      await expect(page.locator("html"), name).toHaveCSS(
        "color-scheme",
        "dark",
      );
    }
  });

  test("gives every interactive control an accessible name and focus ring", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop",
      "The viewport matrix only needs to run once.",
    );

    for (const { name, width, height } of viewports) {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);

      const unnamed = await page.evaluate(() => {
        const nameOf = (el: Element): string => {
          const aria = el.getAttribute("aria-label")?.trim();
          if (aria) return aria;
          const text = el.textContent?.trim();
          if (text) return text;
          const image = el.querySelector("img[alt]");
          return image?.getAttribute("alt")?.trim() ?? "";
        };

        return [...document.querySelectorAll<HTMLElement>("a, button")]
          .filter((el) => {
            const styles = getComputedStyle(el);
            return styles.display !== "none" && styles.visibility !== "hidden";
          })
          .filter((el) => nameOf(el).length === 0)
          .map((el) => el.outerHTML.slice(0, 80));
      });

      expect(unnamed, `unnamed controls at ${name}`).toEqual([]);

      // Walk the visible focus order and require the shared focus ring.
      const focused: string[] = [];

      for (let index = 0; index < 10; index += 1) {
        await page.keyboard.press("Tab");
        const state = await page.evaluate(() => {
          const el = document.activeElement;

          if (!el || el === document.body) return null;

          const styles = getComputedStyle(el);

          return {
            label: (el.getAttribute("aria-label") ?? el.textContent ?? "").trim(),
            outlineStyle: styles.outlineStyle,
            outlineWidth: Number.parseFloat(styles.outlineWidth),
            outlineOffset: Number.parseFloat(styles.outlineOffset),
          };
        });

        if (!state) break;

        focused.push(state.label);
        expect(state.outlineStyle, `${name} outline style`).toBe("solid");
        expect(state.outlineWidth, `${name} outline width`).toBeGreaterThanOrEqual(
          2,
        );
        expect(
          state.outlineOffset,
          `${name} outline offset`,
        ).toBeGreaterThanOrEqual(3);
      }

      expect(focused.length, `focus order at ${name}`).toBeGreaterThan(0);
    }
  });

  test("shows the skip link above the fixed header on first Tab", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop",
      "The focus order is viewport-independent and only needs to run once.",
    );

    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);

    await page.keyboard.press("Tab");

    const skip = page.locator('a[href="#main"]');
    await expect(skip).toBeFocused();

    const geometry = await page.evaluate(() => {
      const link = document.activeElement as HTMLElement;
      const header = document.querySelector<HTMLElement>("#header");
      const box = link.getBoundingClientRect();
      const hit = document.elementFromPoint(
        box.x + box.width / 2,
        box.y + box.height / 2,
      );

      return {
        headerZ: Number(getComputedStyle(header as HTMLElement).zIndex),
        linkZ: Number(getComputedStyle(link).zIndex),
        top: box.top,
        onTop: hit === link || link.contains(hit),
      };
    });

    expect(geometry.linkZ).toBeGreaterThan(geometry.headerZ);
    expect(geometry.onTop).toBe(true);
    expect(geometry.top).toBeGreaterThanOrEqual(0);
  });

  test("moves keyboard focus into main when the skip link is used", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop",
      "The focus order is viewport-independent and only needs to run once.",
    );

    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);

    await page.keyboard.press("Tab");
    await expect(page.locator('a[href="#main"]')).toBeFocused();

    // A fragment link only scrolls when the target is not focusable, which
    // would leave the next Tab back at the top of the document. `main` is a
    // tabindex="-1" target, so Enter has to move focus into the landmark.
    await page.keyboard.press("Enter");
    await expect(page.locator("#main")).toBeFocused();
  });
});
