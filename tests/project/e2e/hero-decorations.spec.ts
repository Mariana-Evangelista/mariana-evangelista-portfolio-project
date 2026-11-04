import { test, expect, type Locator, type Page } from "@playwright/test";
import pageSpec from "../../../page-spec.json" with { type: "json" };
import { heroCopy } from "../../utils/copy";

/**
 * Hero decoration contract (task 4.2).
 *
 * The slice is built from four sketches that have to stay anchored to the copy
 * they belong to. Alt text and decorative treatment come from the PageSpec
 * asset list, so this spec reads the expected values instead of repeating
 * them. Geometry is checked on the reference desktop viewport only; the
 * narrower breakpoints are covered by `hero-responsive.spec.ts`.
 */

interface SpecAsset {
  id: string;
  path: string;
  alt?: string;
}

const assets = pageSpec.assets as unknown as readonly SpecAsset[];

const specAsset = (id: string): SpecAsset => {
  const asset = assets.find((entry) => entry.id === id);

  if (!asset) {
    throw new Error(`page-spec.json has no asset "${id}".`);
  }

  return asset;
};

const fileStem = (path: string): string =>
  path.split("/").pop()?.replace(/\.[^.]+$/, "") ?? path;

const sketch = (page: Page, assetId: string): Locator =>
  page.locator(`#hero img[src*="${fileStem(specAsset(assetId).path)}"]`);

const hexToRgb = (hex: string): string => {
  const value = hex.replace("#", "");
  const [red, green, blue] = [0, 2, 4].map((offset) =>
    Number.parseInt(value.slice(offset, offset + 2), 16),
  );

  return `rgb(${red}, ${green}, ${blue})`;
};

const boxOf = async (locator: Locator) => {
  const box = await locator.boundingBox();

  if (!box) {
    throw new Error("Expected the element to have a layout box.");
  }

  return box;
};

test.describe("hero decorations", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
  });

  test("renders the greeting, the text sketches, and the torn-paper seam", async ({
    page,
  }) => {
    const bubble = sketch(page, "hero-thought-bubble");
    await expect(bubble).toHaveCount(1);
    await expect(bubble).toBeVisible();
    await expect(bubble).toHaveAttribute(
      "alt",
      specAsset("hero-thought-bubble").alt ?? "",
    );

    // The underline, lamp, and cup repeat the adjacent text, so their
    // accessible names come from the PageSpec asset list.
    for (const assetId of [
      "hero-text-underline",
      "hero-lamp-illustration",
      "hero-coffee-illustration",
    ]) {
      const decorative = sketch(page, assetId);

      await expect(decorative, `${assetId} should render`).toHaveCount(1);
      await expect(decorative).toHaveAttribute(
        "alt",
        specAsset(assetId).alt ?? "",
      );
    }

    const seam = page.locator("#hero [data-section-divider]");
    await expect(seam).toHaveCount(1);
    await expect(seam).toHaveAttribute("aria-hidden", "true");
    await expect(seam).toHaveClass(/rasgado--separador/);

    const seamPaper = seam.locator(":scope > .rasgado__fundo");
    await expect(seamPaper).toHaveCount(1);

    const surface = await seamPaper.evaluate((element) => {
      const fiber = window.getComputedStyle(element, "::before");
      const paper = window.getComputedStyle(element, "::after");

      return {
        fiber: fiber.backgroundColor,
        fiberFilter: fiber.filter,
        paperDisplay: paper.display,
      };
    });

    const paperColors = pageSpec.brand.tokens.colors as Record<string, string>;

    expect(surface.fiber).toBe(hexToRgb(paperColors["paper-fiber"]));
    expect(surface.fiberFilter).toContain("url(");
    expect(
      surface.paperDisplay,
      "the separator should be only the light fiber edge",
    ).toBe("none");
  });

  test("tags every sketch with its PageSpec identity", async ({ page }) => {
    const sketches = [
      ["thought-bubble", "hero-thought-bubble"],
      ["underline", "hero-text-underline"],
      ["lamp", "hero-lamp-illustration"],
      ["coffee", "hero-coffee-illustration"],
    ] as const;

    for (const [name, assetId] of sketches) {
      const decoration = page.locator(`#hero img[data-hero-sketch="${name}"]`);

      await expect(decoration, `${name} should render once`).toHaveCount(1);
      await expect(decoration).toHaveAttribute(
        "src",
        new RegExp(fileStem(specAsset(assetId).path)),
      );
    }
  });

  test("stretches the seam edge to edge below the hero copy", async ({
    page,
  }) => {
    const layoutWidth = await page.evaluate(
      () => document.documentElement.clientWidth,
    );
    const hero = await boxOf(page.locator("#hero section"));
    const seam = await boxOf(page.locator("#hero [data-section-divider]"));

    expect(seam.y).toBeGreaterThanOrEqual(hero.y + hero.height - 1);
    expect(seam.x).toBeLessThanOrEqual(0.5);
    expect(seam.width).toBeGreaterThanOrEqual(layoutWidth - 0.5);
    expect(seam.height, "the separator should stay a low strip").toBeGreaterThanOrEqual(40);
    expect(seam.height, "the separator should stay a low strip").toBeLessThanOrEqual(80);
  });

  test("anchors each sketch to the copy it belongs to", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop",
      "Decoration geometry is verified on the reference desktop viewport.",
    );

    const headline = await boxOf(page.locator("#hero h1"));
    const support = await boxOf(
      page.getByText(heroCopy.en.supportText, { exact: true }),
    );
    const cta = await boxOf(page.locator("#hero-cta"));

    const bubble = await boxOf(sketch(page, "hero-thought-bubble"));
    const lamp = await boxOf(sketch(page, "hero-lamp-illustration"));
    const underline = await boxOf(sketch(page, "hero-text-underline"));
    const coffee = await boxOf(sketch(page, "hero-coffee-illustration"));

    // The bubble floats directly above the name.
    expect(bubble.y + bubble.height).toBeLessThanOrEqual(headline.y + 1);

    // The lamp lights the support sentence from its right edge.
    expect(lamp.x).toBeGreaterThanOrEqual(support.x + support.width - 1);

    // The underline sits beneath the support sentence.
    expect(underline.y).toBeGreaterThanOrEqual(support.y + support.height - 1);

    // The cup waits to the left of the primary action.
    expect(coffee.x + coffee.width).toBeLessThanOrEqual(cta.x);
    expect(coffee.y).toBeGreaterThanOrEqual(support.y + support.height);
  });
});
