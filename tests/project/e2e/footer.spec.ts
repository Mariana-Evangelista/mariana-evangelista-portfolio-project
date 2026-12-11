import { test, expect, type Locator, type Page } from "@playwright/test";
import { gotoPage } from "../../utils/navigation";
import { contactMeCopy, footerCopy, logoAlt } from "../../utils/copy";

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
    await gotoPage(page);  });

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
    await expect(footerCta(page)).toHaveAttribute(
      "href",
      "https://linktr.ee/mevangelista",
    );
    await expect(footerCta(page)).toHaveAttribute("target", "_blank");
    await expect(page.locator("#footer [data-footer-copyright]")).toHaveText(
      footerCopy.en.rights,
    );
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
    await gotoPage(page);
    const brand = await boxOf(page.locator("#footer [data-footer-brand]"));
    const cta = await boxOf(footerCta(page));
    const links = await boxOf(page.locator("#footer [data-footer-nav]"));

    expect(brand.y).toBeLessThan(cta.y + cta.height);
    expect(cta.y).toBeLessThan(brand.y + brand.height);
    expect(Math.abs(brand.x - links.x)).toBeLessThanOrEqual(1);
    expect(
      Math.abs(cta.x + cta.width - (links.x + links.width)),
    ).toBeLessThanOrEqual(1);

    expect(links.y).toBeGreaterThanOrEqual(
      Math.max(brand.y + brand.height, cta.y + cta.height),
    );

    await page.setViewportSize({ width: 639, height: 900 });
    await gotoPage(page);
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

    await expect(footer).toHaveClass(/torn-paper--footer/);
    await expect(footer.locator(".torn-paper__background")).toHaveCount(1);

    const paper = await footer.locator(".torn-paper__background").evaluate((layer) => {
      const style = getComputedStyle(layer, "::before");

      return { filter: style.filter, top: style.top };
    });

    expect(paper.filter).toContain("torn-paper-");
    expect(Number.parseFloat(paper.top)).toBeGreaterThan(0);

    const images = await footer.locator("img").evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("src")),
    );

    expect(images).toHaveLength(1);
    expect(images[0]).toContain("logo");
    await expect(footer.locator("img")).toHaveAttribute("alt", logoAlt);

    const socialColor = await footer
      .locator("[data-social-links] a")
      .first()
      .evaluate((link) => getComputedStyle(link).color);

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

    const instagram = footer.locator(
      '[data-social-links] a[aria-label="Instagram"]',
    );

    await expect(instagram).toHaveAttribute(
      "href",
      contactMeCopy.en.instagram,
    );

    const whatsapp = footer.locator(
      '[data-social-links] a[aria-label="WhatsApp"]',
    );

    await expect(whatsapp).toHaveAttribute(
      "href",
      `https://wa.me/${contactMeCopy.en.phone.replace(/\D/g, "")}?text=${encodeURIComponent(contactMeCopy.en.whatsappMessage)}`,
    );
  });

  test("names both footer landmarks and localizes the social label", async ({
    page,
  }) => {
    const nav = page.locator("#footer [data-footer-nav]");
    const social = page.locator("#footer [data-social-links]");

    await expect(nav).toHaveAttribute("aria-label", /\S+/);
    await expect(social).toHaveAttribute("aria-label", /\S+/);

    const socialLabel = await social.getAttribute("aria-label");

    await social.locator("a").first().focus();
    await expect(social.locator("a").first()).toBeFocused();

    await gotoPage(page, "/pt-br/");
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(social).not.toHaveAttribute("aria-label", socialLabel ?? "");
  });

  test("renders the footer copy in the selected locale", async ({ page }) => {
    await gotoPage(page, "/pt-br/");
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");

    const brand = page.locator("#footer [data-footer-brand]");

    await expect(brand).toContainText(footerCopy["pt-BR"].name);
    await expect(brand).toContainText(footerCopy["pt-BR"].role);
    await expect(page.locator("#footer [data-footer-copyright]")).toHaveText(
      footerCopy["pt-BR"].rights,
    );

    for (const key of NAV_KEYS) {
      await expect(
        footerNav(page).filter({ hasText: footerCopy["pt-BR"][key] }),
        key,
      ).toHaveCount(1);
    }

    await expect(footerCta(page)).toHaveText(footerCopy["pt-BR"].cta);
  });
});
