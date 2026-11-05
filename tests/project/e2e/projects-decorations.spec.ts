import { test, expect, type Locator, type Page } from "@playwright/test";
import pageSpec from "../../../page-spec.json" with { type: "json" };

/**
 * Projects decoration contract (task 7.2).
 *
 * The slice frames its title with three drawings and closes with the torn-paper
 * seam. Asset paths, alt text and the decorative treatment come from the
 * PageSpec asset list, so this spec reads the expected values instead of
 * repeating them. Placement is checked on the reference desktop viewport; the
 * phone run covers the responsive contract (corner sketches hidden, underline
 * kept).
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
  page.locator(`#projects img[src*="${fileStem(specAsset(assetId).path)}"]`);

const boxOf = async (locator: Locator) => {
  const box = await locator.boundingBox();

  if (!box) {
    throw new Error("Expected the element to have a layout box.");
  }

  return box;
};

const decorationAssets = [
  ["mockup", "projects-left-mockup-illustration"],
  ["assets-frame", "projects-left-assets-illustration"],
  ["underline", "projects-title-underline"],
] as const;

test.describe("projects decorations", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
  });

  test("renders the three sketches with their PageSpec names", async ({
    page,
  }) => {
    for (const [name, assetId] of decorationAssets) {
      const decoration = sketch(page, assetId);

      await expect(decoration, `${assetId} should render once`).toHaveCount(1);
      await expect(decoration).toHaveAttribute(
        "data-project-sketch",
        name,
      );
      await expect(decoration).toHaveAttribute(
        "alt",
        specAsset(assetId).alt ?? "",
      );
    }
  });

  test("closes the slice with the torn-paper seam", async ({ page }) => {
    const seam = page.locator("#projects [data-section-divider]");

    await expect(seam).toHaveCount(1);
    await expect(seam).toHaveAttribute("aria-hidden", "true");
    await expect(seam).toHaveClass(/rasgado--separador/);

    const paper = seam.locator(":scope > .rasgado__fundo");
    await expect(paper).toHaveCount(1);
  });

  test("frames the title with the mockup and the asset sheet", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop",
      "Decoration geometry is verified on the reference desktop viewport.",
    );

    const heading = await boxOf(page.locator("#projects-title span"));
    const underline = await boxOf(
      sketch(page, "projects-title-underline"),
    );
    const mockup = await boxOf(
      sketch(page, "projects-left-mockup-illustration"),
    );
    const assetSheet = await boxOf(
      sketch(page, "projects-left-assets-illustration"),
    );
    const list = await boxOf(page.locator("[data-projects-list]"));
    const seam = await boxOf(page.locator("#projects [data-section-divider]"));

    // The underline is drawn beneath the title and centred on it.
    expect(underline.y).toBeGreaterThanOrEqual(
      heading.y + heading.height - 1,
    );

    const headingCenter = heading.x + heading.width / 2;
    const underlineCenter = underline.x + underline.width / 2;

    expect(Math.abs(underlineCenter - headingCenter)).toBeLessThanOrEqual(2);

    // The mockup sits left of the title, the asset sheet right of it, and both
    // start above the title line.
    expect(mockup.x + mockup.width).toBeLessThanOrEqual(heading.x);
    expect(assetSheet.x).toBeGreaterThanOrEqual(
      heading.x + heading.width,
    );
    expect(mockup.y).toBeLessThan(heading.y);
    expect(assetSheet.y).toBeLessThan(heading.y);

    // The list opens below the artwork, and the seam closes the slice after it.
    expect(list.y).toBeGreaterThan(underline.y + underline.height);
    expect(seam.y).toBeGreaterThanOrEqual(list.y + list.height - 1);

    const layoutWidth = await page.evaluate(
      () => document.documentElement.clientWidth,
    );

    expect(seam.x).toBeLessThanOrEqual(0.5);
    expect(seam.width).toBeGreaterThanOrEqual(layoutWidth - 0.5);
  });

  test("hides the corner sketches on phones and keeps the underline", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "mobile",
      "The phone run covers the responsive contract.",
    );

    for (const assetId of [
      "projects-left-mockup-illustration",
      "projects-left-assets-illustration",
    ]) {
      await expect(sketch(page, assetId), assetId).toBeHidden();
    }

    await expect(
      sketch(page, "projects-title-underline"),
    ).toBeVisible();
  });
});
