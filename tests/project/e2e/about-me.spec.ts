import { test, expect, type Locator, type Page } from "@playwright/test";
import pageSpec from "../../../page-spec.json" with { type: "json" };
import { aboutMeCopy } from "../../utils/copy";

/**
 * About Me contract (task 5.1).
 *
 * The slice pairs one illustration with a heading and four facts. Expected
 * strings and alt text come from `page-spec.json`, so this spec stays in sync
 * when the copy changes. Geometry is verified on the reference desktop
 * viewport: the photo belongs on the left, the arrow above and slightly left
 * of the heading, and the facts in the right column.
 *
 * Below `lg` the layout is vertical and reads heading → photo → facts: the copy
 * comes first, the photo sits under the heading, and the arrow is hidden
 * because it has no heading to point at. From `lg` the row is horizontal again
 * in every project viewport.
 *
 * The portrait column is capped at 22rem on phones and 26rem from `sm`; at
 * `xl` the photo owns 33rem and the copy 38rem. The heading steps `text-lg` →
 * `sm:text-2xl` → `lg:text-3xl` → `xl:text-4xl`, and the facts step `text-sm` →
 * `sm:text-base` → `lg:text-lg`.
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

const detailKeys = [
  "education",
  "hackathons",
  "experience",
  "stack",
] as const;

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

    const photo = sketch(page, "about-photo");

    await expect(photo, "about-photo should render once").toHaveCount(1);
    await expect(photo).toBeVisible();
    await expect(photo).toHaveAttribute(
      "alt",
      specAsset("about-photo").alt ?? "",
    );

    const arrow = sketch(page, "about-arrow-illustration");

    await expect(arrow, "about-arrow-illustration should render once").toHaveCount(
      1,
    );
    await expect(arrow).toHaveAttribute(
      "alt",
      specAsset("about-arrow-illustration").alt ?? "",
    );

    // The arrow only has a heading to point at while the row is horizontal.
    if ((page.viewportSize()?.width ?? 0) >= 1024) {
      await expect(arrow).toBeVisible();
    } else {
      await expect(arrow).toBeHidden();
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

  test("keeps the new column caps and type ramp", async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop",
      "The viewport matrix only needs to run once.",
    );

    const cases = [
      { width: 375, photoMax: 352, heading: 18, facts: 14 },
      { width: 639, photo: 352, heading: 18, facts: 14 },
      { width: 640, photo: 416, heading: 24, facts: 16 },
      { width: 1024, heading: 30, facts: 18 },
      { width: 1440, photo: 528, copy: 608, heading: 36, facts: 18 },
    ] as const;

    for (const expected of cases) {
      await page.setViewportSize({ width: expected.width, height: 900 });
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);

      const label = `${expected.width}px`;
      const columns = page.locator("#about-me > div > div");
      const photo = await boxOf(columns.first());

      if ("photoMax" in expected) {
        expect(photo.width, label).toBeLessThanOrEqual(expected.photoMax);
      } else if ("photo" in expected) {
        expect(photo.width, label).toBeCloseTo(expected.photo, 0);
      }

      if ("copy" in expected) {
        const copy = await boxOf(columns.nth(1));
        expect(copy.width, label).toBeCloseTo(expected.copy, 0);
      }

      await expect(page.locator("#about-me-title"), label).toHaveCSS(
        "font-size",
        `${expected.heading}px`,
      );
      await expect(page.locator("#about-me ul"), label).toHaveCSS(
        "font-size",
        `${expected.facts}px`,
      );
    }
  });

  test("orders heading, photo, and facts below lg and keeps the row from lg", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop",
      "The viewport matrix only needs to run once.",
    );

    for (const width of [320, 375, 639, 640, 767, 768, 1023, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);

      const label = `${width}px`;
      const photo = await boxOf(sketch(page, "about-photo"));
      const heading = await boxOf(page.locator("#about-me-title"));
      const facts = await boxOf(page.locator("#about-me ul"));
      const arrow = sketch(page, "about-arrow-illustration");

      if (width < 1024) {
        // Vertical: the heading, then the photo, then the facts.
        expect(heading.y + heading.height, label).toBeLessThanOrEqual(
          photo.y + 1,
        );
        expect(photo.y + photo.height, label).toBeLessThanOrEqual(facts.y + 1);
        await expect(arrow, label).toBeHidden();

        // Only the image is centred on small screens: the copy stays on the
        // content gutter instead of being centred as a block.
        const content = page.locator("#about-me > div");
        const contentBox = await boxOf(content);
        const contentPadding = await content.evaluate((element) =>
          Number.parseFloat(getComputedStyle(element).paddingLeft),
        );

        expect(heading.x, label).toBeCloseTo(
          contentBox.x + contentPadding,
          0,
        );
        expect(facts.x, label).toBeCloseTo(
          contentBox.x + contentPadding,
          0,
        );
        expect(
          Math.abs(photo.x + photo.width / 2 - (contentBox.x + contentBox.width / 2)),
          label,
        ).toBeLessThan(2);
      } else {
        // Horizontal: the photo owns the left column and the arrow annotates
        // the heading again.
        expect(photo.x + photo.width, label).toBeLessThanOrEqual(
          heading.x + 1,
        );
        expect(photo.x + photo.width, label).toBeLessThanOrEqual(facts.x + 1);
        await expect(arrow, label).toBeVisible();
      }
    }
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
