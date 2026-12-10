import { test, expect, type Locator, type Page } from "@playwright/test";
import { gotoPage } from "../../utils/navigation";
import siteData from "../../../src/static-data/site.json" with { type: "json" };
import { aboutMeCopy, contactMeCopy } from "../../utils/copy";

interface SpecAsset {
  id: string;
  path: string;
  alt?: string;
}

const assets = siteData.assets as unknown as readonly SpecAsset[];

const specAsset = (id: string): SpecAsset => {
  const asset = assets.find((entry) => entry.id === id);

  if (!asset) {
    throw new Error(`site.json has no asset "${id}".`);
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
    await gotoPage(page);  });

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
    const facts = await boxOf(page.locator("#about-me [data-about-details]"));

    expect(photo.x + photo.width).toBeLessThanOrEqual(heading.x);
    expect(photo.x + photo.width).toBeLessThanOrEqual(facts.x);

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
      await gotoPage(page);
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
      await expect(page.locator("#about-me [data-about-details]"), label).toHaveCSS(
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
      await gotoPage(page);
      const label = `${width}px`;
      const photo = await boxOf(sketch(page, "about-photo"));
      const heading = await boxOf(page.locator("#about-me-title"));
      const facts = await boxOf(page.locator("#about-me [data-about-details]"));
      const arrow = sketch(page, "about-arrow-illustration");

      if (width < 1024) {

        expect(heading.y + heading.height, label).toBeLessThanOrEqual(
          photo.y + 1,
        );
        expect(photo.y + photo.height, label).toBeLessThanOrEqual(facts.y + 1);
        await expect(arrow, label).toBeHidden();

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

        expect(photo.x + photo.width, label).toBeLessThanOrEqual(
          heading.x + 1,
        );
        expect(photo.x + photo.width, label).toBeLessThanOrEqual(facts.x + 1);
        await expect(arrow, label).toBeVisible();
      }
    }
  });

  test("renders the section copy in the selected locale", async ({ page }) => {
    await gotoPage(page, "/pt-br/");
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

  test("shows the GitHub, LinkedIn, and Instagram links under the copy", async ({
    page,
  }) => {
    const social = page.locator('#about-me [data-social-variant="about"]');

    await expect(page.locator("#about-me p")).toHaveText(
      aboutMeCopy.en.learnMore,
    );

    await expect(social).toHaveAttribute(
      "aria-label",
      aboutMeCopy.en.socialLabel,
    );

    const links = social.getByRole("link");

    await expect(links).toHaveCount(3);
    await expect(links.nth(0)).toHaveAttribute("href", contactMeCopy.en.github);
    await expect(links.nth(0)).toHaveAttribute("aria-label", "GitHub");
    await expect(links.nth(0)).toHaveAttribute("target", "_blank");
    await expect(links.nth(1)).toHaveAttribute(
      "href",
      contactMeCopy.en.linkedin,
    );
    await expect(links.nth(1)).toHaveAttribute("aria-label", "LinkedIn");
    await expect(links.nth(2)).toHaveAttribute(
      "href",
      contactMeCopy.en.instagram,
    );
    await expect(links.nth(2)).toHaveAttribute("aria-label", "Instagram");
    await expect(links.nth(2)).toHaveAttribute("target", "_blank");
  });
});
