import { test, expect, type Locator, type Page } from "@playwright/test";
import pageSpec from "../../../page-spec.json" with { type: "json" };
import { servicesCopy } from "../../utils/copy";

// The SVG turbulence filters are expensive to rasterise across many viewport
// reloads; keep headroom for the parallel local runs without hiding failures.
test.describe.configure({ timeout: 60_000 });

/**
 * Services contract (task 6.1).
 *
 * The slice is a heading plus four numbered entries printed on the torn-paper
 * band. Expected strings and alt text come from `page-spec.json`, so this spec
 * stays in sync when the copy changes.
 *
 * The paper is generated in CSS, so instead of looking for background images
 * the spec probes the `.rasgado--faixa` layers and their SVG filters. The band
 * is centred and inset from the viewport edges, with a 96rem cap; the list
 * inside stays on the 1440px content column. Geometry is verified on the
 * reference desktop viewport: the arrow points at the list from the right of
 * the heading and the four entries share one row. Below `xl` the grid folds to
 * two columns on the band; only phones (`xs`) drop the band and stack the
 * entries as torn cards.
 */

interface SpecAsset {
  id: string;
  path: string;
  alt?: string;
}

const assets = pageSpec.assets as unknown as readonly SpecAsset[];
const colors = pageSpec.brand.tokens.colors as Record<string, string>;

const specAsset = (id: string): SpecAsset => {
  const asset = assets.find((entry) => entry.id === id);

  if (!asset) {
    throw new Error(`page-spec.json has no asset "${id}".`);
  }

  return asset;
};

const fileStem = (path: string): string =>
  path.split("/").pop()?.replace(/\.[^.]+$/, "") ?? path;

const asset = (page: Page, assetId: string): Locator =>
  page.locator(`#services img[src*="${fileStem(specAsset(assetId).path)}"]`);

const positions = [1, 2, 3, 4] as const;

/** Spec numbers travel as a list; the copy helper types them as text. */
const numbers = servicesCopy.en.numbers as unknown as string[];

const item = (page: Page, position: number): Locator =>
  page.locator(`#services li[data-service-position="${position}"]`);

const hexToRgb = (hex: string): string => {
  const value = hex.replace("#", "");
  const [red, green, blue] = [0, 2, 4].map((offset) =>
    Number.parseInt(value.slice(offset, offset + 2), 16),
  );

  return `rgb(${red}, ${green}, ${blue})`;
};

const relativeLuminance = (hex: string): number => {
  const value = hex.replace("#", "");
  const [red, green, blue] = [0, 2, 4].map((offset) => {
    const channel = Number.parseInt(value.slice(offset, offset + 2), 16) / 255;

    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

const contrastRatio = (foreground: string, background: string): number => {
  const lighter = Math.max(
    relativeLuminance(foreground),
    relativeLuminance(background),
  );
  const darker = Math.min(
    relativeLuminance(foreground),
    relativeLuminance(background),
  );

  return (lighter + 0.05) / (darker + 0.05);
};

const boxOf = async (locator: Locator) => {
  const box = await locator.boundingBox();

  if (!box) {
    throw new Error("Expected the element to have a layout box.");
  }

  return box;
};

test.describe("services", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
  });

  test("renders the heading and the four numbered services", async ({
    page,
  }) => {
    await expect(
      page.getByRole("heading", {
        level: 2,
        name: servicesCopy.en.heading,
      }),
    ).toBeVisible();

    for (const position of positions) {
      const entry = item(page, position);

      await expect(entry).toHaveCount(1);
      await expect(
        entry.locator("[data-service-number]"),
      ).toHaveText(numbers[position - 1]);
      await expect(entry.getByRole("heading", { level: 3 })).toHaveText(
        servicesCopy.en[`item${position}Title`],
      );
      await expect(entry.locator("p")).toHaveText(
        servicesCopy.en[`item${position}Description`],
      );
    }
  });

  test("renders the CSS torn-paper band and the sketched arrow", async ({
    page,
  }) => {
    const band = page.locator("#services .rasgado--faixa");
    await expect(band, "the paper band should render once").toHaveCount(1);

    const paper = band.locator(":scope > .rasgado__fundo");
    await expect(paper).toHaveCount(1);

    const width = page.viewportSize()?.width ?? 0;

    if (width >= 640) {
      await expect(paper).toBeVisible();

      const surface = await paper.evaluate((element) => {
        const fiber = window.getComputedStyle(element, "::before");
        const sheet = window.getComputedStyle(element, "::after");

        return {
          fiber: fiber.backgroundColor,
          sheet: sheet.backgroundColor,
          fiberFilter: fiber.filter,
          sheetFilter: sheet.filter,
        };
      });

      expect(surface.fiber).toBe(hexToRgb(colors["paper-fiber"]));
      expect(surface.sheet).toBe(hexToRgb(colors["paper-surface"]));
      expect(surface.fiberFilter).toContain("url(");
      expect(surface.sheetFilter).toContain("url(");
      expect(surface.fiberFilter).not.toBe(surface.sheetFilter);
    } else {
      await expect(
        paper,
        "phones should replace the band with torn cards",
      ).toBeHidden();
    }

    const arrow = asset(page, "services-arrow-illustration");

    await expect(arrow, "the arrow should render once").toHaveCount(1);
    await expect(arrow).toBeVisible();
    await expect(arrow).toHaveAttribute(
      "alt",
      specAsset("services-arrow-illustration").alt ?? "",
    );

    const titleBox = await boxOf(page.locator("#services-title"));
    const arrowBox = await boxOf(arrow);

    expect(
      arrowBox.x - (titleBox.x + titleBox.width),
      "the arrow should keep a 1rem gap from the heading",
    ).toBeCloseTo(16, 0);
  });

  test("keeps the paper band inset from the viewport and capped", async ({
    page,
  }) => {
    for (const width of [640, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);

      const band = await boxOf(page.locator("#services .rasgado--faixa"));
      const label = `${width}px`;

      expect(band.x, label).toBeCloseTo(24, 0);
      expect(band.width, label).toBeCloseTo(width - 48, 0);
      expect(band.x + band.width, label).toBeCloseTo(width - 24, 0);
    }

    // Wide screens stop the sheet at 96rem and centre it instead of letting the
    // paper grow with the viewport.
    await page.setViewportSize({ width: 1920, height: 900 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);

    const band = await boxOf(page.locator("#services .rasgado--faixa"));
    const list = await boxOf(page.locator("#services ul"));

    expect(band.width).toBeCloseTo(1536, 0);
    expect(band.x).toBeCloseTo((1920 - 1536) / 2, 0);
    expect(list.width).toBeCloseTo(1440, 0);
    expect(list.x).toBeGreaterThanOrEqual(band.x);
    expect(list.x + list.width).toBeLessThanOrEqual(band.x + band.width + 1);
  });

  test("uses the revised type scale across breakpoints", async ({ page }) => {
    const expectations = [
      { width: 375, heading: 18, title: 18, description: 14, badge: 48 },
      { width: 768, heading: 24, title: 20, description: 16, badge: 52 },
      { width: 1024, heading: 30, title: 20, description: 18, badge: 52 },
      { width: 1440, heading: 36, title: 20, description: 18, badge: 52 },
    ];

    for (const expected of expectations) {
      await page.setViewportSize({ width: expected.width, height: 900 });
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);

      const entry = item(page, 1);
      const sizes = await entry.evaluate((element) => {
        const badge = element.querySelector("[data-service-number]")
          ?.parentElement as HTMLElement | null;

        return {
          title: getComputedStyle(
            element.querySelector("h3") as HTMLElement,
          ).fontSize,
          description: getComputedStyle(
            element.querySelector("p") as HTMLElement,
          ).fontSize,
          badge: badge ? getComputedStyle(badge).width : "",
        };
      });

      const label = `${expected.width}px`;

      await expect(page.locator("#services-title")).toHaveCSS(
        "font-size",
        `${expected.heading}px`,
      );
      expect(sizes.title, label).toBe(`${expected.title}px`);
      expect(sizes.description, label).toBe(`${expected.description}px`);
      expect(sizes.badge, label).toBe(`${expected.badge}px`);
    }
  });

  test("folds the entries from four columns to two to one", async ({
    page,
  }) => {
    for (const width of [375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);

      const boxes = [];

      for (const position of positions) {
        boxes.push(await boxOf(item(page, position)));
      }

      const label = `${width}px`;

      if (width >= 1280) {
        // One row of four: same top edge, left to right.
        for (let index = 1; index < boxes.length; index += 1) {
          expect(Math.abs(boxes[index].y - boxes[0].y), label).toBeLessThan(2);
          expect(boxes[index].x, label).toBeGreaterThan(
            boxes[index - 1].x + boxes[index - 1].width,
          );
        }
      } else if (width >= 640) {
        // Two columns: pairs share a row and the second row starts below.
        expect(Math.abs(boxes[1].y - boxes[0].y), label).toBeLessThan(2);
        expect(Math.abs(boxes[2].x - boxes[0].x), label).toBeLessThan(2);
        expect(boxes[2].y, label).toBeGreaterThan(
          boxes[0].y + boxes[0].height,
        );
      } else {
        // One column: every entry starts below the previous one.
        for (let index = 1; index < boxes.length; index += 1) {
          expect(boxes[index].y, label).toBeGreaterThan(
            boxes[index - 1].y + boxes[index - 1].height,
          );
        }
      }
    }
  });

  test("keeps every entry inside the torn-paper band", async ({ page }) => {
    for (const width of [640, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);

      const band = await boxOf(page.locator("#services .rasgado--faixa"));

      for (const position of positions) {
        const entry = await boxOf(item(page, position));
        const label = `${width}px, service ${position}`;

        expect(entry.y, label).toBeGreaterThanOrEqual(band.y);
        expect(entry.y + entry.height, label).toBeLessThanOrEqual(
          band.y + band.height,
        );
      }
    }
  });

  test("turns each entry into a torn-paper card on phones", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);

    await expect(
      page.locator('#services img[src*="realistic-paper"]'),
      "paper images should be gone",
    ).toHaveCount(0);

    expect(
      contrastRatio(colors["paper-text"], colors["paper-surface"]),
      "paper text should stay readable",
    ).toBeGreaterThanOrEqual(4.5);

    const filters = new Set<string>();

    for (const position of positions) {
      const card = item(page, position);

      await expect(card).toHaveClass(/rasgado--card/);
      await expect(
        card.locator(":scope > .rasgado__fundo"),
        `service ${position} should print its own paper`,
      ).toBeVisible();

      const styles = await card.evaluate((element) => {
        const computed = window.getComputedStyle(element);
        const paper = element.querySelector(
          ":scope > .rasgado__fundo",
        ) as HTMLElement;
        const fiber = window.getComputedStyle(paper, "::before");
        const sheet = window.getComputedStyle(paper, "::after");

        return {
          color: computed.color,
          width: element.getBoundingClientRect().width,
          transform: computed.transform,
          fiber: fiber.backgroundColor,
          sheet: sheet.backgroundColor,
          fiberFilter: fiber.filter,
          sheetFilter: sheet.filter,
        };
      });

      expect(styles.color, `service ${position}`).toBe(
        hexToRgb(colors["paper-text"]),
      );
      expect(styles.width, `service ${position}`).toBeLessThanOrEqual(520);
      expect(styles.width, `service ${position}`).toBeLessThan(375);
      expect(styles.transform, `service ${position}`).not.toBe("none");
      expect(styles.fiber, `service ${position}`).toBe(
        hexToRgb(colors["paper-fiber"]),
      );
      expect(styles.sheet, `service ${position}`).toBe(
        hexToRgb(colors["paper-surface"]),
      );
      expect(styles.fiberFilter, `service ${position}`).toContain("url(");
      expect(styles.sheetFilter, `service ${position}`).toContain("url(");

      filters.add(styles.fiberFilter);
    }

    expect(filters.size, "each card should use its own seed").toBe(
      positions.length,
    );
  });

  test("swaps the section copy when the language toggles", async ({ page }) => {
    await page.locator("#language-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");

    await expect(page.locator("#services-title")).toHaveText(
      servicesCopy["pt-BR"].heading,
    );

    for (const position of positions) {
      const entry = item(page, position);

      await expect(
        entry.locator("[data-service-number]"),
      ).toHaveText(numbers[position - 1]);
      await expect(entry.getByRole("heading", { level: 3 })).toHaveText(
        servicesCopy["pt-BR"][`item${position}Title`],
      );
      await expect(entry.locator("p")).toHaveText(
        servicesCopy["pt-BR"][`item${position}Description`],
      );
    }
  });
});
