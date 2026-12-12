import { test, expect, type Page } from "@playwright/test";
import { gotoPage } from "../../utils/navigation";

import { notFoundCopy } from "../../utils/copy";

const X_SKETCH = "x-circle";

const expectCenteredScope = async (
  page: Page,
  scope: "en" | "pt-BR",
): Promise<void> => {
  const panel = page.locator(`[data-not-found-scope="${scope}"]`);
  await expect(panel).toHaveCSS("display", "flex");

  const sheet = page.locator(
    `[data-not-found-scope="${scope}"] .torn-paper`,
  );
  const box = await sheet.boundingBox();
  const viewport = page.viewportSize();

  expect(box).not.toBeNull();
  expect(viewport).not.toBeNull();

  if (!box || !viewport) return;

  expect(
    Math.abs(box.x + box.width / 2 - viewport.width / 2),
  ).toBeLessThan(1);
};

test.describe("not found", () => {
  test("serves the localized English page with noindex", async ({ page }) => {
    const response = await gotoPage(page, "/missing-page");

    expect(response?.status()).toBe(404);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator('[data-not-found-scope="en"]')).toBeVisible();
    await expect(page.locator('[data-not-found-scope="pt-BR"]')).toBeHidden();
    await expect(
      page.locator('[data-not-found-scope="pt-BR"]'),
    ).toHaveAttribute("hidden", "");
    await expect(
      page.locator('[data-not-found-scope="en"]'),
    ).not.toHaveAttribute("hidden", "");
    await expectCenteredScope(page, "en");
    expect(await page.title()).toContain(notFoundCopy.en.title);
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
      "content",
      "en_US",
    );
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex,follow",
    );
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      notFoundCopy.en.title,
    );
    await expect(page.getByRole("main")).toContainText(
      notFoundCopy.en.message,
    );
    await expect(
      page.getByRole("link", { name: notFoundCopy.en.cta }),
    ).toHaveAttribute("href", "/");
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    await expect(page.locator('link[rel="alternate"]')).toHaveCount(0);

    const sketch = page.locator(
      `[data-not-found-scope="en"] img[src*="${X_SKETCH}"]`,
    );
    await expect(sketch).toHaveAttribute("aria-hidden", "true");
    await expect(sketch).toHaveAttribute("alt", "");
  });

  test("serves the localized pt-BR page under the locale route", async ({
    page,
  }) => {
    const response = await gotoPage(page, "/pt-br/missing-page");

    expect(response?.status()).toBe(404);
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(page.locator('[data-not-found-scope="pt-BR"]')).toBeVisible();
    await expect(page.locator('[data-not-found-scope="en"]')).toBeHidden();
    await expect(
      page.locator('[data-not-found-scope="en"]'),
    ).toHaveAttribute("hidden", "");
    await expect(
      page.locator('[data-not-found-scope="pt-BR"]'),
    ).not.toHaveAttribute("hidden", "");
    await expectCenteredScope(page, "pt-BR");
    expect(await page.title()).toContain(notFoundCopy["pt-BR"].title);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      notFoundCopy["pt-BR"].message,
    );
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
      "content",
      "pt_BR",
    );
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      notFoundCopy["pt-BR"].title,
    );
    await expect(
      page.getByRole("link", { name: notFoundCopy["pt-BR"].cta }),
    ).toHaveAttribute("href", "/pt-br/");
  });

  test("serves the English 404 for an unprefixed missing path", async ({
    request,
  }) => {
    const response = await request.get("/missing-page", {
      headers: { "Accept-Language": "pt-BR,pt;q=0.9" },
    });
    const html = await response.text();

    expect(response.status()).toBe(404);
    expect(html).toContain('lang="en"');
    expect(html).toContain(notFoundCopy.en.title);
  });

  test("serves the dedicated pt-BR 404 without the locale script", async ({
    page,
  }) => {
    const response = await gotoPage(page, "/pt-br/404/");

    expect(response?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex,follow",
    );
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      notFoundCopy["pt-BR"].title,
    );
    await expect(
      page.getByRole("link", { name: notFoundCopy["pt-BR"].cta }),
    ).toHaveAttribute("href", "/pt-br/");
    await expect(
      page.locator('script[src*="not-found-locale"]'),
    ).toHaveCount(0);
  });
});
