import { test, expect } from "@playwright/test";
import { headerCopy, localeCodes } from "../../utils/copy";

/**
 * Language switcher contract (task 2.2).
 *
 * The header owns the only switcher, but it drives the shared locale store:
 * every localized node on the page must swap in place, the document language
 * must follow, and the choice must survive a reload — all without navigation.
 */
test.describe("language toggle", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("swaps every localized node without navigating", async ({ page }) => {
    const toggle = page.locator("#language-toggle");

    await expect(toggle).toHaveAttribute(
      "aria-label",
      `${localeCodes.en} — ${headerCopy.en.languageLabel}: Switch to Portuguese`,
    );

    // A value stored on the window survives only if the page is not reloaded.
    await page.evaluate(() => {
      (window as Window & { localeMarker?: string }).localeMarker = "kept";
    });

    await toggle.click();

    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(page.locator("html")).toHaveAttribute("data-locale", "pt-BR");
    await expect(toggle).toContainText("PT");
    await expect(toggle).toHaveAttribute(
      "aria-label",
      `${localeCodes["pt-BR"]} — ${headerCopy["pt-BR"].languageLabel}: Mudar para inglês`,
    );

    const localizedNodes = page.locator("[data-i18n-pt-br]");
    expect(await localizedNodes.count()).toBeGreaterThan(0);

    const mismatches = await localizedNodes.evaluateAll((nodes) =>
      nodes
        .filter((node) => node.textContent !== node.getAttribute("data-i18n-pt-br"))
        .map((node) => node.textContent ?? ""),
    );
    expect(mismatches).toEqual([]);

    const marker = await page.evaluate(
      () => (window as Window & { localeMarker?: string }).localeMarker,
    );
    expect(marker).toBe("kept");
  });

  test("remembers the chosen locale after a reload", async ({ page }) => {
    await page.locator("#language-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");

    await page.reload();

    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(page.locator("#language-toggle")).toContainText("PT");
    await expect(
      page.locator('#mobile-menu a[href="#about-me"]'),
    ).toHaveText(headerCopy["pt-BR"].aboutMe);
  });
});
