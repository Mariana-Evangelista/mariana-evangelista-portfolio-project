import { test, expect } from "@playwright/test";
import pageSpec from "../../../page-spec.json" with { type: "json" };

/**
 * Page-level contract for task 10.1.
 *
 * Every expected value comes from `page-spec.json`, so editing the spec updates
 * both the rendered `<head>` and this test. The checks cover the acceptance
 * criteria: exact metadata, section order, and a single, sequential heading
 * outline.
 */

const { seo } = pageSpec;

/**
 * Body sections in the order the reference reads top to bottom. The order is
 * authored in `page-spec.json` (`order` on every section), so editing the spec
 * updates the route and this expectation together instead of leaving a second
 * hand-maintained list behind.
 */
const SECTION_ORDER = [...pageSpec.content.sections]
  .sort((left, right) => left.order - right.order)
  .map((section) => section.id);

test.describe("page metadata", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("title, description, canonical, keywords, and robots match the spec", async ({
    page,
  }) => {
    await expect(page).toHaveTitle(seo.title);

    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      seo.description,
    );
    await expect(page.locator('meta[name="keywords"]')).toHaveAttribute(
      "content",
      seo.keywords.join(", "),
    );
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      seo.robots,
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      seo.canonical,
    );
  });

  test("Open Graph and Twitter cards describe the same page", async ({
    page,
  }) => {
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute(
      "content",
      "website",
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      seo.title,
    );
    await expect(
      page.locator('meta[property="og:description"]'),
    ).toHaveAttribute("content", seo.description);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      seo.canonical,
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image",
    );
    await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute(
      "content",
      seo.title,
    );
  });
});

test.describe("page assembly", () => {
  test("sections render in the reference order", async ({ page }) => {
    await page.goto("/");

    const sectionIds = await page
      .locator(SECTION_ORDER.map((id) => `#${id}`).join(", "))
      .evaluateAll((elements) => elements.map((element) => element.id));

    expect(sectionIds).toEqual([...SECTION_ORDER]);
  });

  test("the outline has one h1 and never skips a heading level", async ({
    page,
  }) => {
    await page.goto("/");

    const levels = await page
      .locator("h1, h2, h3, h4, h5, h6")
      .evaluateAll((headings) =>
        headings.map((heading) => Number(heading.tagName.slice(1))),
      );

    expect(levels.filter((level) => level === 1)).toHaveLength(1);
    expect(levels[0]).toBe(1);

    for (let index = 1; index < levels.length; index += 1) {
      expect(
        levels[index],
        `heading ${index + 1} skips a level below ${levels[index - 1]}`,
      ).toBeLessThanOrEqual(levels[index - 1] + 1);
    }
  });
});
