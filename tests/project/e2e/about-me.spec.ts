import { test, expect, type Locator, type Page } from "@playwright/test";
import pageSpec from "../../../page-spec.json" with { type: "json" };
import { aboutMeCopy } from "../../utils/copy";

/**
 * About Me contract (task 5.1).
 *
 * The slice pairs one illustration with a heading and three facts. Expected
 * strings and alt text come from `page-spec.json`, so this spec stays in sync
 * when the copy changes. Geometry is verified on the reference desktop
 * viewport: the photo belongs on the left, the arrow above and slightly left
 * of the heading, and the facts in the right column.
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
  page.locator(`#about-me img[src*="${fileStem(specAsset(assetId).path)}"]`);

const detailKeys = ["education", "experience", "hackathons"] as const;

const boxOf = async (locator: Locator) => {
  const box = await locator.boundingBox();

  if (!box) {
    throw new Error("Expected the element to have a layout box.");
  }

  return box;
};

test.describe("about me", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
  });

  test("renders the heading, the facts, and both illustrations", async ({
    page,
  }) => {
    await expect(
      page.getByRole("heading", {
        level: 2,
        name: aboutMeCopy.en.heading,
      }),
    ).toBeVisible();

    for (const key of detailKeys) {
      await expect(
        page.locator(`#about-me [data-about-detail="${key}"]`),
      ).toHaveText(aboutMeCopy.en[key]);
    }

    for (const assetId of ["about-photo", "about-arrow-illustration"]) {
      const illustration = sketch(page, assetId);

      await expect(illustration, `${assetId} should render once`).toHaveCount(
        1,
      );
      await expect(illustration).toBeVisible();
      await expect(illustration).toHaveAttribute(
        "alt",
        specAsset(assetId).alt ?? "",
      );
    }
  });

  test("places the photo left of the copy and the arrow above the heading", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop",
      "About geometry is verified on the reference desktop viewport.",
    );

    const photo = await boxOf(sketch(page, "about-photo"));
    const arrow = await boxOf(sketch(page, "about-arrow-illustration"));
    const heading = await boxOf(page.locator("#about-me-title"));
    const facts = await boxOf(page.locator("#about-me ul"));

    // The polaroid stack owns the left column; both copy blocks start to its
    // right, so the illustration never pushes the reading order around.
    expect(photo.x + photo.width).toBeLessThanOrEqual(heading.x);
    expect(photo.x + photo.width).toBeLessThanOrEqual(facts.x);

    // The arrow points at the heading from above and leans into the gutter.
    // Its transparent canvas overlaps the heading line box, so only the top
    // edge is compared: the drawn arrow itself ends well above the text.
    expect(arrow.y).toBeLessThan(heading.y);
    expect(arrow.x).toBeLessThan(heading.x);
  });

  test("swaps the section copy when the language toggles", async ({ page }) => {
    await page.locator("#language-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");

    await expect(page.locator("#about-me-title")).toHaveText(
      aboutMeCopy["pt-BR"].heading,
    );

    for (const key of detailKeys) {
      await expect(
        page.locator(`#about-me [data-about-detail="${key}"]`),
      ).toHaveText(aboutMeCopy["pt-BR"][key]);
    }
  });
});
