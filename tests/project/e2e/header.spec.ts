import { test, expect } from "@playwright/test";

/**
 * Header slice contract (task 2.1).
 *
 * Covers the desktop composition on the 1116px column, the gold pill CTA, the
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

  test("anchors logo left, nav centered, and actions right", async ({ page }) => {
    const header = page.locator("#header");
    await expect(header).toBeVisible();

    const headerBox = await header.boundingBox();
    expect(headerBox?.height).toBe(90);
    expect(headerBox?.y).toBe(0);

    const logo = page.getByRole("img", { name: "ME Anagram Logo" });
    await expect(logo).toBeVisible();

    const nav = page.locator("#header nav").first();
    const links = nav.getByRole("link");
    await expect(links).toHaveCount(5);
    await expect(links).toHaveText([
      "Home",
      "About Me",
      "Services",
      "Projects",
      "Contact Me",
    ]);

    await expect(page.locator("#language-toggle")).toBeVisible();
    await expect(page.locator("#header-cta")).toBeVisible();
    await expect(page.locator("#mobile-menu-button")).toBeHidden();

    const logoBox = await logo.boundingBox();
    const navBox = await nav.boundingBox();
    const ctaBox = await page.locator("#header-cta").boundingBox();

    expect(logoBox?.x).toBeLessThan(navBox?.x ?? 0);
    expect(ctaBox?.x).toBeGreaterThan(navBox?.x ?? 0);

    // The nav is centered on the page, not on the content column.
    const navCenter = (navBox?.x ?? 0) + (navBox?.width ?? 0) / 2;
    expect(Math.abs(navCenter - 720)).toBeLessThan(4);

    // The CTA is a gold pill with a 999px radius.
    const ctaStyles = await page.locator("#header-cta").evaluate((el) => {
      const styles = getComputedStyle(el);
      return { backgroundColor: styles.backgroundColor, borderRadius: styles.borderRadius };
    });
    expect(ctaStyles.backgroundColor).toBe("rgb(204, 156, 51)");
    expect(ctaStyles.borderRadius).toBe("999px");
  });

  test("switches all header copy between en and pt-BR", async ({ page }) => {
    const toggle = page.locator("#language-toggle");
    const nav = page.locator("#header nav").first();

    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(toggle).toHaveAttribute(
      "aria-label",
      "Language: Switch to Portuguese",
    );

    await toggle.click();

    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(nav.getByRole("link").nth(1)).toHaveText("Sobre mim");
    await expect(page.locator("#header-cta")).toHaveText("Vamos conversar!");
    await expect(toggle).toHaveAttribute("aria-label", "Idioma: Mudar para inglês");

    await toggle.click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(nav.getByRole("link").nth(1)).toHaveText("About Me");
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
    await expect(page.getByRole("img", { name: "ME Anagram Logo" })).toBeVisible();
    await expect(page.locator("#language-toggle")).toBeVisible();
    await expect(menuButton).toBeVisible();

    await page.keyboard.press("Escape");

    await expect(menuButton).toHaveAttribute("aria-expanded", "false");
    await expect(menu).toBeHidden();
    await expect(menuButton).toBeFocused();
  });
});
