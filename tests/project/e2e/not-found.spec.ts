import { test, expect } from "@playwright/test";

import { notFoundCopy } from "../../utils/copy";

const X_SKETCH = "x-circle";
const LEFT_ARROW = "left-arrow";

test.describe("not found", () => {
  test("serves the localized English page with noindex", async ({ page }) => {
    const response = await page.goto("/missing-page");

    expect(response?.status()).toBe(404);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex,follow",
    );
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      notFoundCopy.en.heading,
    );
    await expect(page.getByRole("main")).toContainText(
      notFoundCopy.en.message,
    );
    await expect(
      page.getByRole("link", { name: notFoundCopy.en.cta }),
    ).toHaveAttribute("href", "/");
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    await expect(page.locator('link[rel="alternate"]')).toHaveCount(0);

    const sketch = page.locator(`img[src*="${X_SKETCH}"]`);
    await expect(sketch).toHaveAttribute("aria-hidden", "true");
    await expect(sketch).toHaveAttribute("alt", "");

    const arrow = page.locator(
      `a[href="/"] img[src*="${LEFT_ARROW}"]`,
    );
    await expect(arrow).toHaveAttribute("aria-hidden", "true");
    await expect(arrow).toHaveAttribute("alt", "");
  });

  test("serves the localized pt-BR page under the locale route", async ({
    page,
  }) => {
    const response = await page.goto("/pt-br/missing-page");

    expect(response?.status()).toBe(404);
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      notFoundCopy["pt-BR"].heading,
    );
    await expect(
      page.getByRole("link", { name: notFoundCopy["pt-BR"].cta }),
    ).toHaveAttribute("href", "/pt-br/");
  });

  test("negotiates the locale for an unprefixed missing path", async ({
    request,
  }) => {
    const response = await request.get("/missing-page", {
      headers: { "Accept-Language": "pt-BR,pt;q=0.9" },
    });
    const html = await response.text();

    expect(response.status()).toBe(404);
    expect(html).toContain('lang="pt-BR"');
    expect(html).toContain(notFoundCopy["pt-BR"].heading);
  });
});
