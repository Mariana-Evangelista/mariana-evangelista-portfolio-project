import { test, expect } from "@playwright/test";
import { waitForVisualStability } from "../../utils/stability";

/**
 * Global verification pass (task 10.2).
 *
 * The slice specs prove each section in isolation. This spec checks the seams
 * the visitor actually experiences across the 1440px reference width, the
 * tablet breakpoint, and a phone: no horizontal overflow, readable text on both
 * the navy canvas and the torn-paper sheets, a visible focus indicator on the
 * skip-link target, and a reduced-motion path that really disables smooth
 * scrolling instead of being outranked by a utility class.
 *
 * The viewport matrix runs once on desktop because geometry and paint order do
 * not depend on the Playwright project, and the screenshots are attached to the
 * report as evidence for each width.
 */
const viewports = [
  { name: "desktop-1440", width: 1440, height: 1024 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "mobile-375", width: 375, height: 812 },
] as const;

test.describe("global verification pass", () => {
  test("captures every reference width without horizontal overflow", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop",
      "The viewport matrix only needs to run once.",
    );

    for (const { name, width, height } of viewports) {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      await waitForVisualStability(page);

      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));

      expect(metrics.scrollWidth, `${name} horizontal overflow`).toBeLessThanOrEqual(
        metrics.clientWidth,
      );

      // The fixed header stays painted at the top of every width.
      const header = page.locator("#header");
      await expect(header, name).toBeVisible();

      const headerBox = await header.boundingBox();
      expect(headerBox?.y, `${name} header offset`).toBe(0);

      // The navigation seam: phones use the trigger and the overlay, while the
      // tablet and desktop widths render the inline nav and the header CTA.
      const menuButton = page.locator("#mobile-menu-button");
      const desktopNav = page.locator("#header nav").first();

      if (width < 768) {
        await expect(menuButton, `${name} menu trigger`).toBeVisible();
        await expect(desktopNav, `${name} inline nav`).toBeHidden();
      } else {
        await expect(menuButton, `${name} menu trigger`).toBeHidden();
        await expect(desktopNav, `${name} inline nav`).toBeVisible();
        await expect(
          page.locator("#header-cta"),
          `${name} header CTA`,
        ).toBeVisible();
      }

      const screenshot = await page.screenshot({ animations: "disabled" });
      await testInfo.attach(`global-${name}`, {
        body: screenshot,
        contentType: "image/png",
      });
    }
  });

  test("keeps every text surface at AA contrast", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop",
      "Contrast tokens do not change with the viewport.",
    );

    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);

    const failures = await page.evaluate(() => {
      interface Color {
        red: number;
        green: number;
        blue: number;
        alpha: number;
      }

      const parse = (value: string): Color | null => {
        const hex = value.match(/^#([0-9a-f]{6})$/i);

        if (hex) {
          const hexValue = hex[1];
          return {
            red: Number.parseInt(hexValue.slice(0, 2), 16),
            green: Number.parseInt(hexValue.slice(2, 4), 16),
            blue: Number.parseInt(hexValue.slice(4, 6), 16),
            alpha: 1,
          };
        }

        const rgb = value.match(/rgba?\(([^)]+)\)/);

        if (!rgb) return null;

        const channels = rgb[1]
          .split(",")
          .map((part) => Number.parseFloat(part));

        return {
          red: channels[0],
          green: channels[1],
          blue: channels[2],
          alpha: channels[3] ?? 1,
        };
      };

      const blend = (foreground: Color, background: Color): Color => ({
        red:
          foreground.red * foreground.alpha +
          background.red * (1 - foreground.alpha),
        green:
          foreground.green * foreground.alpha +
          background.green * (1 - foreground.alpha),
        blue:
          foreground.blue * foreground.alpha +
          background.blue * (1 - foreground.alpha),
        alpha: 1,
      });

      const luminance = (color: Color) => {
        const channel = (value: number) => {
          const normalized = value / 255;
          return normalized <= 0.03928
            ? normalized / 12.92
            : ((normalized + 0.055) / 1.055) ** 2.4;
        };

        return (
          0.2126 * channel(color.red) +
          0.7152 * channel(color.green) +
          0.0722 * channel(color.blue)
        );
      };

      const ratio = (first: Color, second: Color) => {
        const light = luminance(first);
        const dark = luminance(second);
        return (
          (Math.max(light, dark) + 0.05) / (Math.min(light, dark) + 0.05)
        );
      };

      const root = getComputedStyle(document.documentElement);
      const paper =
        parse(root.getPropertyValue("--color-paper-surface").trim()) ?? {
          red: 139,
          green: 139,
          blue: 139,
          alpha: 1,
        };

      const backgroundOf = (element: HTMLElement): Color => {
        let node: HTMLElement | null = element;
        let accumulated: Color = { red: 0, green: 0, blue: 0, alpha: 0 };

        while (node) {
          // Torn-paper sheets paint through a sibling pseudo-element, so the
          // text ancestor chain never reaches their surface colour directly.
          if (node.classList.contains("rasgado")) {
            return blend(paper, accumulated);
          }

          const color = parse(getComputedStyle(node).backgroundColor);

          if (color && color.alpha > 0) {
            accumulated = blend(
              { ...color, alpha: color.alpha * (1 - accumulated.alpha) },
              accumulated,
            );

            if (accumulated.alpha >= 0.999) return accumulated;
          }

          node = node.parentElement;
        }

        return { red: 1, green: 1, blue: 1, alpha: 1 };
      };

      const failures: string[] = [];
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
      );
      const checked = new Set<HTMLElement>();
      let node = walker.nextNode();

      while (node) {
        const text = node.textContent?.trim();

        if (text && node.parentElement) {
          const element = node.parentElement;

          if (!checked.has(element)) {
            checked.add(element);

            const styles = getComputedStyle(element);
            const color = parse(styles.color);

            if (
              color &&
              styles.visibility !== "hidden" &&
              styles.display !== "none" &&
              element.getClientRects().length > 0
            ) {
              const background = backgroundOf(element);
              const contrast = ratio(blend(color, background), background);
              const size = Number.parseFloat(styles.fontSize);
              const weight = Number.parseInt(styles.fontWeight, 10);
              const large = size >= 24 || (weight >= 700 && size >= 18.66);
              const minimum = large ? 3 : 4.5;

              if (contrast < minimum) {
                failures.push(
                  `${element.tagName.toLowerCase()} "${text.slice(0, 40)}": ${contrast.toFixed(2)} < ${minimum}`,
                );
              }
            }
          }
        }

        node = walker.nextNode();
      }

      return failures;
    });

    expect(failures).toEqual([]);
  });

  test("honours reduced motion for in-page scrolling", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop",
      "The reduced-motion contract only needs to run once.",
    );

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    const scrollBehavior = await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollBehavior,
    );

    expect(scrollBehavior).toBe("auto");
  });

  test("keeps a visible focus ring on the skip-link target", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop",
      "Focus order is viewport-independent and only needs to run once.",
    );

    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);

    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");

    await expect(page.locator("#main")).toBeFocused();

    const ring = await page.evaluate(() => {
      const styles = getComputedStyle(document.activeElement as HTMLElement);

      return {
        style: styles.outlineStyle,
        width: Number.parseFloat(styles.outlineWidth),
        offset: Number.parseFloat(styles.outlineOffset),
      };
    });

    expect(ring.style).toBe("solid");
    expect(ring.width).toBeGreaterThanOrEqual(2);
    expect(ring.offset).toBeGreaterThanOrEqual(3);
  });
});
