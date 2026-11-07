import { test, expect } from "@playwright/test";
import { headerCopy, logoAlt } from "../../utils/copy";

/**
 * Mobile menu slice contract (task 3.1).
 *
 * The hamburger opens a full-screen overlay below the fixed header. The header
 * row itself never scrolls away or gets covered: the logo stays on the far
 * left, and the language switcher sits immediately before the hamburger. The
 * overlay repeats every nav link plus the CTA and is fully keyboard operable.
 */
test.describe("header — mobile menu", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
  });

  test("opens a full-screen overlay below the visible header", async ({
    page,
  }) => {
    const header = page.locator("#header");
    const trigger = page.locator("#mobile-menu-button");
    const menu = page.locator("#mobile-menu");

    await expect(trigger).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(menu).toBeHidden();

    const headerBox = await header.boundingBox();
    expect(headerBox?.y).toBe(0);
    expect(headerBox?.height).toBe(96);

    await trigger.click();

    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(menu).toBeVisible();

    const menuBox = await menu.boundingBox();
    expect(menuBox?.x).toBe(0);
    expect(menuBox?.width).toBe(375);
    // Starts exactly where the fixed header ends and reaches the bottom edge.
    expect(menuBox?.y).toBe(96);
    expect((menuBox?.y ?? 0) + (menuBox?.height ?? 0)).toBe(812);

    // The header is still painted above the overlay.
    await expect(header).toBeVisible();
    const headerZ = await header.evaluate((el) => getComputedStyle(el).zIndex);
    const menuZ = await menu.evaluate((el) => getComputedStyle(el).zIndex);
    expect(Number(headerZ)).toBeGreaterThan(Number(menuZ));

    // Logo hugs the left gutter; language switcher sits beside the hamburger.
    const logo = header.getByRole("img", { name: logoAlt });
    const language = page.locator("#language-toggle");
    await expect(logo).toBeVisible();
    await expect(language).toBeVisible();
    await expect(trigger).toBeVisible();

    const logoBox = await logo.boundingBox();
    const languageBox = await language.boundingBox();
    const triggerBox = await trigger.boundingBox();

    expect(logoBox?.x).toBe(16);
    expect((languageBox?.x ?? 0) + (languageBox?.width ?? 0)).toBeLessThanOrEqual(
      triggerBox?.x ?? 0,
    );
    expect((triggerBox?.x ?? 0) + (triggerBox?.width ?? 0)).toBeLessThanOrEqual(
      375 - 16,
    );

    // Five nav links plus the CTA travel in the overlay.
    await expect(menu.getByRole("link")).toHaveCount(6);
    await expect(menu.getByRole("link")).toHaveText([
      headerCopy.en.home,
      headerCopy.en.aboutMe,
      headerCopy.en.services,
      headerCopy.en.projects,
      headerCopy.en.contactMe,
      headerCopy.en.cta,
    ]);
    await expect(page.locator("#mobile-menu-cta")).toBeVisible();
  });

  test("cycles keyboard focus inside the header and closes on Escape", async ({
    page,
    browserName,
  }) => {
    // Safari/WebKit only tabs through form controls unless the visitor turns on
    // full keyboard access, so link-to-link traversal is only assertable here.
    test.skip(
      browserName === "webkit",
      "WebKit does not tab through links by default.",
    );

    const trigger = page.locator("#mobile-menu-button");
    const menu = page.locator("#mobile-menu");

    await trigger.click();
    await expect(menu).toBeVisible();

    const firstLink = menu.getByRole("link").first();
    await expect(firstLink).toBeFocused();

    // Walk the whole menu: five links, then the CTA.
    for (const label of [
      headerCopy.en.aboutMe,
      headerCopy.en.services,
      headerCopy.en.projects,
      headerCopy.en.contactMe,
      headerCopy.en.cta,
    ]) {
      await page.keyboard.press("Tab");
      await expect(menu.getByRole("link", { name: label })).toBeFocused();
    }

    // Tabbing past the CTA wraps to the first control in the header.
    await page.keyboard.press("Tab");
    await expect(
      page.locator("#header").getByRole("link", { name: logoAlt }),
    ).toBeFocused();

    // Shift+Tab from the first control wraps back to the CTA.
    await page.keyboard.press("Shift+Tab");
    await expect(
      menu.getByRole("link", { name: headerCopy.en.cta }),
    ).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(menu).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute("aria-label", "Open menu");
  });

  test("dismisses the overlay when a destination is chosen", async ({
    page,
  }) => {
    const trigger = page.locator("#mobile-menu-button");
    const menu = page.locator("#mobile-menu");

    await trigger.click();
    await expect(menu).toBeVisible();

    await menu.getByRole("link", { name: headerCopy.en.aboutMe }).click();

    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(menu).toBeHidden();
  });
});
