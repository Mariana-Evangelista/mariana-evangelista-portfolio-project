import { test, expect } from "@playwright/test";
import { gotoPage } from "../../utils/navigation";

import { LOCALE_COOKIE_NAME } from "../../../src/i18n/request-locale";
import { headerCopy, localeCodes } from "../../utils/copy";

test.describe("language toggle", () => {
  test("navigates to the pt-BR route and remembers the choice", async ({
    page,
  }) => {
    await gotoPage(page);

    const toggle = page.locator("#language-toggle");

    await expect(toggle).toHaveAttribute("href", "/pt-br/");
    await expect(toggle).toHaveAttribute("hreflang", "pt-BR");
    await expect(toggle).toHaveAttribute(
      "aria-label",
      `${localeCodes.en} — ${headerCopy.en.languageLabel}: Switch to Portuguese`,
    );

    await Promise.all([page.waitForURL("**/pt-br/"), toggle.click()]);

    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(page.locator("#language-toggle")).toHaveAttribute("href", "/");
    await expect(page.locator("#language-toggle")).toContainText("PT");

    const stored = (await page.context().cookies()).find(
      (cookie) => cookie.name === LOCALE_COOKIE_NAME,
    );
    expect(stored?.value).toBe("pt-BR");
  });

  test("keeps the root route in English when the Portuguese preference is saved", async ({
    page,
  }) => {
    await gotoPage(page);

    await Promise.all([
      page.waitForURL("**/pt-br/"),
      page.locator("#language-toggle").click(),
    ]);

    await gotoPage(page);

    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    const stored = (await page.context().cookies()).find(
      (cookie) => cookie.name === LOCALE_COOKIE_NAME,
    );
    expect(stored?.value).toBe("pt-BR");
  });

  test("returns to English from the pt-BR route", async ({ page }) => {
    await gotoPage(page, "/pt-br/");

    await Promise.all([
      page.waitForURL((url) => url.pathname === "/"),
      page.locator("#language-toggle").click(),
    ]);

    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("#language-toggle")).toContainText("EN");
  });
});
