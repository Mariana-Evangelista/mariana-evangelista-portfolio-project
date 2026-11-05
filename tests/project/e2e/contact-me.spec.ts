import { test, expect, type Locator, type Page } from "@playwright/test";
import pageSpec from "../../../page-spec.json" with { type: "json" };
import { contactMeCopy } from "../../utils/copy";

/**
 * Contact Me contract (task 8.1).
 *
 * The slice closes the page with a heading, one support sentence, four contact
 * rows, and the vintage phone illustration. Expected strings and alt text come
 * from `page-spec.json`, so this spec stays in sync when the copy changes.
 * Destinations are derived from the same values instead of being repeated.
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
  page.locator(`#contact-me img[src*="${fileStem(specAsset(assetId).path)}"]`);

const channel = (page: Page, id: string): Locator =>
  page.locator(`#contact-me [data-contact-channel="${id}"]`);

const channels = ["email", "phone", "github", "linkedin"] as const;

const dialable = (value: string): string => value.replace(/[^\d+]/g, "");

const boxOf = async (locator: Locator) => {
  const box = await locator.boundingBox();

  if (!box) {
    throw new Error("Expected the element to have a layout box.");
  }

  return box;
};

test.describe("contact me", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
  });

  test("renders the heading, support text, and channels", async ({
    page,
  }) => {
    await expect(
      page.getByRole("heading", {
        level: 2,
        name: contactMeCopy.en.heading,
      }),
    ).toBeVisible();

    await expect(page.locator("#contact-me p").first()).toHaveText(
      contactMeCopy.en.supportText,
    );

    for (const id of channels) {
      await expect(channel(page, id), id).toHaveCount(1);
      await expect(channel(page, id)).toHaveText(contactMeCopy.en[id]);
    }

    await expect(channel(page, "email")).toHaveAttribute(
      "href",
      `mailto:${contactMeCopy.en.email}`,
    );
    await expect(channel(page, "phone")).toHaveAttribute(
      "href",
      `tel:${dialable(contactMeCopy.en.phone)}`,
    );
    await expect(channel(page, "github")).toHaveAttribute(
      "href",
      contactMeCopy.en.github,
    );
    await expect(channel(page, "linkedin")).toHaveAttribute(
      "href",
      contactMeCopy.en.linkedin,
    );

    for (const id of ["github", "linkedin"] as const) {
      await expect(channel(page, id), id).toHaveAttribute("target", "_blank");
      await expect(channel(page, id), id).toHaveAttribute(
        "rel",
        /noopener/,
      );
    }
  });

  test("renders both PageSpec illustrations with their accessible names", async ({
    page,
  }, testInfo) => {
    for (const id of [
      "contact-emphasis",
      "contact-phone-illustration",
    ] as const) {
      const image = sketch(page, id);

      await expect(image, id).toHaveCount(1);
      await expect(image).toHaveAttribute("alt", specAsset(id).alt ?? "");
    }

    const emphasis = sketch(page, "contact-emphasis");
    const phone = sketch(page, "contact-phone-illustration");

    if (testInfo.project.name === "mobile") {
      // The drawings are decorative, so the narrow layout drops both instead
      // of squeezing them against the copy.
      await expect(emphasis).toBeHidden();
      await expect(phone).toBeHidden();
      return;
    }

    await expect(emphasis).toBeVisible();
    await expect(phone).toBeVisible();
  });

  test("orders the copy and places the phone beside it on desktop", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop",
      "Contact geometry is verified on the reference desktop viewport.",
    );

    const heading = await boxOf(page.locator("#contact-me-title"));
    const support = await boxOf(page.locator("#contact-me p").first());
    const list = await boxOf(page.locator("#contact-me address"));
    const phone = await boxOf(sketch(page, "contact-phone-illustration"));

    // Reading order: heading, then support, then the contact rows.
    expect(heading.y).toBeLessThan(support.y);
    expect(support.y).toBeLessThan(list.y);

    // The phone sits to the right of the contact rows instead of pushing the
    // copy around.
    expect(phone.x).toBeGreaterThan(list.x + list.width);
    expect(phone.x + phone.width).toBeLessThanOrEqual(1440);

    // The emphasis strokes annotate the heading from above and slightly left.
    const emphasis = await boxOf(sketch(page, "contact-emphasis"));

    expect(emphasis.y).toBeLessThan(heading.y);
    expect(emphasis.x).toBeLessThan(heading.x);
  });

  test("drops the phone below md and restores it from md", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop",
      "The viewport matrix only needs to run once.",
    );

    const phone = sketch(page, "contact-phone-illustration");

    for (const width of [375, 640]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);

      await expect(phone, `${width}px`).toBeHidden();
      await expect(
        page.locator("#contact-me address"),
        `${width}px`,
      ).toBeVisible();
    }

    await page.setViewportSize({ width: 768, height: 900 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);

    await expect(phone, "768px").toBeVisible();
  });

  test("swaps the section copy when the language toggles", async ({ page }) => {
    await page.locator("#language-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");

    await expect(page.locator("#contact-me-title")).toHaveText(
      contactMeCopy["pt-BR"].heading,
    );
    await expect(page.locator("#contact-me p").first()).toHaveText(
      contactMeCopy["pt-BR"].supportText,
    );

    for (const id of channels) {
      await expect(channel(page, id)).toHaveText(contactMeCopy["pt-BR"][id]);
    }
  });
});
