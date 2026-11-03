import { test, expect, type Locator, type Page } from "@playwright/test";
import pageSpec from "../../../page-spec.json" with { type: "json" };
import { servicesCopy } from "../../utils/copy";

/**
 * Services contract (task 6.1).
 *
 * The slice is a heading plus four numbered entries printed on the torn-paper
 * band. Expected strings and alt text come from `page-spec.json`, so this spec
 * stays in sync when the copy changes.
 *
 * Geometry is verified on the reference desktop viewport: the arrow points at
 * the list from the right of the heading, the four entries share one row, and
 * every entry sits on the paper rather than on the navy canvas around it. Below
 * `lg` the grid folds to two columns on tablets and one column on phones, so
 * the entries stack instead of shrinking into unreadable columns.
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

const asset = (page: Page, assetId: string): Locator =>
  page.locator(`#services img[src*="${fileStem(specAsset(assetId).path)}"]`);

const positions = [1, 2, 3, 4] as const;

/** Spec numbers travel as a list; the copy helper types them as text. */
const numbers = servicesCopy.en.numbers as unknown as string[];

const item = (page: Page, position: number): Locator =>
  page.locator(`#services li[data-service-position="${position}"]`);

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

  test("renders the paper band and the sketched arrow", async ({ page }) => {
    const paper = asset(page, "services-list-background");

    await expect(paper, "the paper band should render once").toHaveCount(1);
    await expect(paper).toBeVisible();
    await expect(paper).toHaveAttribute(
      "alt",
      specAsset("services-list-background").alt ?? "",
    );

    const arrow = asset(page, "services-arrow-illustration");

    await expect(arrow, "the arrow should render once").toHaveCount(1);
    await expect(arrow).toBeVisible();
    await expect(arrow).toHaveAttribute(
      "alt",
      specAsset("services-arrow-illustration").alt ?? "",
    );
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

      if (width >= 1024) {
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

  test("keeps every entry inside the paper band", async ({ page }) => {
    for (const width of [375, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);

      const paper = await boxOf(asset(page, "services-list-background"));

      for (const position of positions) {
        const entry = await boxOf(item(page, position));
        const label = `${width}px, service ${position}`;

        expect(entry.y, label).toBeGreaterThanOrEqual(paper.y);
        expect(entry.y + entry.height, label).toBeLessThanOrEqual(
          paper.y + paper.height,
        );
      }
    }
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
