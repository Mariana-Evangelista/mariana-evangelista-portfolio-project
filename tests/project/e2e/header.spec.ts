import { test, expect } from "@playwright/test";
import { headerCopy, localeCodes, logoAlt } from "../../utils/copy";

/**
 * Header slice contract (task 2.1).
 *
 * Covers the full-bleed desktop row (logo on the left gutter, nav in the middle
 * of the free space, actions on the right gutter), the gold pill CTA, the
 * locale wiring for both languages, and the mobile overlay behaviour that the
 * header owns.
 */
test.describe("header — desktop", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop",
      "Desktop navigation is only rendered at the lg breakpoint.",
    );
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
  });

  test("anchors logo left, nav between, and actions right", async ({ page }) => {
    const header = page.locator("#header");
    await expect(header).toBeVisible();

    const headerBox = await header.boundingBox();
    // h-12 on the 8px scale: 12 × 0.5rem = 96px.
    expect(headerBox?.height).toBe(96);
    expect(headerBox?.y).toBe(0);

    // The navy bar is full-bleed, but its row is centred on its own 1512px
    // measure with the px-4 gutter (2rem) inside that row.
    const row = header.locator("div").first();
    const rowBox = await row.boundingBox();
    expect(rowBox?.width).toBe(1440);
    expect(rowBox?.x).toBe(0);
    await expect(row).toHaveCSS("max-width", "1512px");
    await expect(row).toHaveCSS("padding-left", "32px");
    await expect(row).toHaveCSS("padding-right", "32px");

    const logo = header.getByRole("img", { name: logoAlt });
    await expect(logo).toBeVisible();

    const nav = page.locator("#header nav").first();
    const links = nav.getByRole("link");
    await expect(links).toHaveCount(5);
    await expect(links).toHaveText([
      headerCopy.en.home,
      headerCopy.en.aboutMe,
      headerCopy.en.services,
      headerCopy.en.projects,
      headerCopy.en.contactMe,
    ]);

    const toggle = page.locator("#language-toggle");
    const cta = page.locator("#header-cta");
    await expect(toggle).toBeVisible();
    await expect(cta).toBeVisible();
    await expect(page.locator("#mobile-menu-button")).toBeHidden();

    const logoBox = await logo.boundingBox();
    const navBox = await nav.boundingBox();
    const toggleBox = await toggle.boundingBox();
    const ctaBox = await cta.boundingBox();

    // The logo hugs the left gutter and the action group hugs the right one.
    expect(logoBox?.x).toBe(32);
    expect((ctaBox?.x ?? 0) + (ctaBox?.width ?? 0)).toBe(1408);

    // Language switcher sits immediately left of the CTA.
    expect(toggleBox?.x).toBeLessThan(ctaBox?.x ?? 0);

    // `justify-between` keeps the nav in the middle of the free space between
    // the logo and the action group, not centered on the viewport.
    const navCenter = (navBox?.x ?? 0) + (navBox?.width ?? 0) / 2;
    const freeSpaceCenter =
      ((logoBox?.x ?? 0) + (logoBox?.width ?? 0) + (toggleBox?.x ?? 0)) / 2;
    expect(navCenter).toBeGreaterThan(logoBox?.x ?? 0);
    expect(navCenter).toBeLessThan(ctaBox?.x ?? 0);
    expect(Math.abs(navCenter - freeSpaceCenter)).toBeLessThan(4);

    // The CTA is a gold pill (rounded-full, no dedicated radius token).
    const ctaStyles = await cta.evaluate((el) => {
      const styles = getComputedStyle(el);
      return { backgroundColor: styles.backgroundColor, borderRadius: styles.borderRadius };
    });
    expect(ctaStyles.backgroundColor).toBe("rgb(204, 156, 51)");
    expect(parseFloat(ctaStyles.borderRadius)).toBeGreaterThanOrEqual(999);

    // Above the row cap the extra width becomes a centred gutter on both sides.
    await page.setViewportSize({ width: 1920, height: 900 });

    const centeredRow = await row.boundingBox();
    expect(centeredRow?.width).toBe(1512);
    expect(centeredRow?.x).toBe((1920 - 1512) / 2);
  });

  test("switches all header copy between en and pt-BR", async ({ page }) => {
    const toggle = page.locator("#language-toggle");
    const nav = page.locator("#header nav").first();

    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(toggle).toHaveAttribute(
      "aria-label",
      `${localeCodes.en} — ${headerCopy.en.languageLabel}: Switch to Portuguese`,
    );

    await toggle.click();

    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(nav.getByRole("link").nth(1)).toHaveText(
      headerCopy["pt-BR"].aboutMe,
    );
    await expect(page.locator("#header-cta")).toHaveText(
      headerCopy["pt-BR"].cta,
    );
    await expect(toggle).toHaveAttribute(
      "aria-label",
      `${localeCodes["pt-BR"]} — ${headerCopy["pt-BR"].languageLabel}: Mudar para inglês`,
    );

    await toggle.click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(nav.getByRole("link").nth(1)).toHaveText(
      headerCopy.en.aboutMe,
    );
  });
});

test.describe("header — mobile", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("opens a full-screen menu below the header and closes on Escape", async ({
    page,
  }) => {
    await page.goto("/");

    const menuButton = page.locator("#mobile-menu-button");
    const menu = page.locator("#mobile-menu");

    await expect(menuButton).toBeVisible();
    await expect(menuButton).toHaveAttribute("aria-expanded", "false");
    await expect(menu).toBeHidden();

    await menuButton.click();

    await expect(menuButton).toHaveAttribute("aria-expanded", "true");
    await expect(menu).toBeVisible();
    await expect(menu.getByRole("link")).toHaveCount(6); // five links + CTA

    // The header stays visible above the overlay.
    await expect(
      page.locator("#header").getByRole("img", { name: logoAlt }),
    ).toBeVisible();
    await expect(page.locator("#language-toggle")).toBeVisible();
    await expect(menuButton).toBeVisible();

    await page.keyboard.press("Escape");

    await expect(menuButton).toHaveAttribute("aria-expanded", "false");
    await expect(menu).toBeHidden();
    await expect(menuButton).toBeFocused();
  });
});
