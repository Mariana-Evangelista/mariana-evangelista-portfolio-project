import { test, expect, type Locator, type Page } from "@playwright/test";
import { footerCopy, logoAlt } from "../../utils/copy";

/**
 * Footer contract (task 9.1).
 *
 * Expected strings come from `page-spec.json`, so the spec stays in sync when
 * the copy changes. The navigation is compared against the header rather than
 * restating the anchors, which is exactly the "mirrors the header" promise.
 */

const NAV_KEYS = ["home", "aboutMe", "services", "projects", "contactMe"] as const;

const footerNav = (page: Page) =>
  page.locator("#footer [data-footer-nav] a");

const footerCta = (page: Page) => page.locator("#footer-cta");

const boxOf = async (locator: Locator) => {
  const box = await locator.boundingBox();

  if (!box) {
    throw new Error("Expected the element to have a layout box.");
  }

  return box;
};

test.describe("footer", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
  });

  test("renders the name, role, nav links, and CTA from the footer copy", async ({
    page,
  }) => {
    const brand = page.locator("#footer [data-footer-brand]");

    await expect(brand).toContainText(footerCopy.en.name);
    await expect(brand).toContainText(footerCopy.en.role);

    for (const key of NAV_KEYS) {
      await expect(
        footerNav(page).filter({ hasText: footerCopy.en[key] }),
        key,
      ).toHaveCount(1);
    }

    await expect(footerCta(page)).toHaveText(footerCopy.en.cta);
    await expect(footerCta(page)).toHaveAttribute("href", "#contact-me");
  });

  test("mirrors the header navigation", async ({ page }) => {
    const headerLinks = page.locator("#header > div:first-child > nav a");
    const footerLinks = footerNav(page);

    await expect(footerLinks).toHaveCount(NAV_KEYS.length);

    const headerHrefs = await headerLinks.evaluateAll((links) =>
      links.map((link) => link.getAttribute("href")),
    );
    const footerHrefs = await footerLinks.evaluateAll((links) =>
      links.map((link) => link.getAttribute("href")),
    );

    expect(footerHrefs).toEqual(headerHrefs);
  });

  test("keeps the brand and CTA on one row with the links below at sm", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop",
      "The sm row only needs one run.",
    );

    await page.setViewportSize({ width: 640, height: 900 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);

    const brand = await boxOf(page.locator("#footer [data-footer-brand]"));
    const cta = await boxOf(footerCta(page));
    const links = await boxOf(page.locator("#footer [data-footer-nav]"));

    // Brand and CTA share the first row, pinned to the content edges by
    // `justify-between`; the links row starts at the same left edge.
    expect(brand.y).toBeLessThan(cta.y + cta.height);
    expect(cta.y).toBeLessThan(brand.y + brand.height);
    expect(Math.abs(brand.x - links.x)).toBeLessThanOrEqual(1);
    expect(
      Math.abs(cta.x + cta.width - (links.x + links.width)),
    ).toBeLessThanOrEqual(1);

    // The links take the full measure on a second row below both.
    expect(links.y).toBeGreaterThanOrEqual(
      Math.max(brand.y + brand.height, cta.y + cta.height),
    );

    // The sm composition is a breakpoint band: below it the three groups keep
    // stacking in DOM order.
    await page.setViewportSize({ width: 639, height: 900 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);

    const stackedLinks = await boxOf(page.locator("#footer [data-footer-nav]"));
    const stackedCta = await boxOf(footerCta(page));

    expect(stackedCta.y).toBeGreaterThan(
      stackedLinks.y + stackedLinks.height,
    );
  });

  test("prints the torn paper sheet and inks the social glyphs", async ({
    page,
  }) => {
    const footer = page.locator("#footer");

    await expect(footer).toHaveClass(/rasgado--rodape/);
    await expect(footer.locator(".rasgado__fundo")).toHaveCount(1);

    // The sheet starts below the element top, so the navy canvas shows above
    // the tear and the edge can rise and fall with the shared paper filters.
    const paper = await footer.locator(".rasgado__fundo").evaluate((layer) => {
      const style = getComputedStyle(layer, "::before");

      return { filter: style.filter, top: style.top };
    });

    expect(paper.filter).toContain("rasgado-");
    expect(Number.parseFloat(paper.top)).toBeGreaterThan(0);

    // No raster paper is allowed: the only image in the footer is the logo.
    const images = await footer.locator("img").evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("src")),
    );

    expect(images).toHaveLength(1);
    expect(images[0]).toContain("logo");
    await expect(footer.locator("img")).toHaveAttribute("alt", logoAlt);

    const socialColor = await footer
      .locator("[data-footer-social] a")
      .first()
      .evaluate((link) => getComputedStyle(link).color);

    // The glyphs carry the navy canvas ink directly on the paper, so the
    // assertion probes the utility instead of restating the hex value.
    const inkToken = await page.evaluate(() => {
      const probe = document.createElement("span");
      probe.className = "text-surface-canvas";
      probe.style.position = "fixed";
      probe.style.left = "-9999px";
      document.body.appendChild(probe);
      const color = getComputedStyle(probe).color;
      probe.remove();
      return color;
    });

    expect(socialColor).toBe(inkToken);
  });

  test("names both footer landmarks and localizes the social label", async ({
    page,
  }) => {
    const nav = page.locator("#footer [data-footer-nav]");
    const social = page.locator("#footer [data-footer-social]");

    await expect(nav).toHaveAttribute("aria-label", /\S+/);
    await expect(social).toHaveAttribute("aria-label", /\S+/);

    const socialLabel = await social.getAttribute("aria-label");

    await social.locator("a").first().focus();
    await expect(social.locator("a").first()).toBeFocused();

    await page.locator("#language-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(social).not.toHaveAttribute("aria-label", socialLabel ?? "");
  });

  test("swaps the footer copy when the language toggles", async ({ page }) => {
    await page.locator("#language-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");

    const brand = page.locator("#footer [data-footer-brand]");

    await expect(brand).toContainText(footerCopy["pt-BR"].name);
    await expect(brand).toContainText(footerCopy["pt-BR"].role);

    for (const key of NAV_KEYS) {
      await expect(
        footerNav(page).filter({ hasText: footerCopy["pt-BR"][key] }),
        key,
      ).toHaveCount(1);
    }

    await expect(footerCta(page)).toHaveText(footerCopy["pt-BR"].cta);
  });
});
