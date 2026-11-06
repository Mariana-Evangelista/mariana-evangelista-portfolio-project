import { test, expect, type Page } from "@playwright/test";
import { footerCopy } from "../../utils/copy";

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

  test("prints the torn paper sheet with the footer icon token", async ({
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

    const socialColor = await footer
      .locator("[data-footer-social] a")
      .first()
      .evaluate((link) => getComputedStyle(link).color);

    expect(socialColor).toBe("rgb(130, 138, 145)");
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
