import { test, expect } from "@playwright/test";
import { gotoPage } from "../../utils/navigation";
import { heroCopy } from "../../utils/copy";

test.describe("hero", () => {
  test.beforeEach(async ({ page }) => {
    await gotoPage(page);  });

  test("renders the greeting, headline, role, and support copy", async ({
    page,
  }) => {
    const hero = page.locator("#hero");
    await expect(hero).toBeVisible();

    await expect(
      hero.locator('[data-hero-sketch="thought-bubble"]'),
    ).toHaveAttribute(
      "alt",
      "A sketch-style Illustration thought bubble with the text 'Hello World! I'm'",
    );

    await expect(page.locator("h1")).toHaveCount(1);
    await expect(hero.getByRole("heading", { level: 1 })).toHaveText(
      heroCopy.en.name,
    );

    const headline = hero.getByRole("heading", { level: 1 });
    await expect(headline).toHaveCSS("font-family", /BBH Bartle/);
    await expect(headline).toHaveCSS("color", "rgb(204, 156, 51)");

    await expect(hero).toContainText(heroCopy.en.role);
    await expect(hero).toContainText(heroCopy.en.subtitle);
    await expect(hero).toContainText(heroCopy.en.supportText);
  });

  test("pairs the primary CTA with the secondary work link", async ({
    page,
  }) => {
    const cta = page.locator("#hero-cta");
    await expect(cta).toBeVisible();
    await expect(cta).toHaveAttribute(
      "href",
      "https://linktr.ee/mevangelista",
    );
    await expect(cta).toHaveAttribute("target", "_blank");
    await expect(cta).toHaveText(heroCopy.en.cta);
    await expect(cta).toHaveCSS("background-color", "rgb(204, 156, 51)");

    const secondary = page.locator("#hero-cta + a");
    await expect(secondary).toHaveAttribute("href", "#projects");
    await expect(secondary).toContainText(heroCopy.en.seeMyWork);

    const box = await cta.boundingBox();
    const viewport = page.viewportSize();
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(
      viewport?.height ?? 0,
    );
  });

  test("hover and focus follow the action tokens", async ({
    page,
  }, testInfo) => {

    test.skip(
      testInfo.project.name !== "desktop",
      "Pointer hover and Tab focus are desktop interactions.",
    );

    const cta = page.locator("#hero-cta");

    await cta.hover();
    await expect(cta).toHaveCSS("background-color", "rgb(212, 168, 74)");

    for (let i = 0; i < 20; i += 1) {
      await page.keyboard.press("Tab");
      const activeId = await page.evaluate(
        () => document.activeElement?.id ?? "",
      );
      if (activeId === "hero-cta") break;
    }
    await expect(cta).toBeFocused();
    await expect(cta).toHaveCSS("outline-style", "solid");
    await expect(cta).toHaveCSS("outline-width", "2px");
    await expect(cta).toHaveCSS("outline-offset", "3px");
  });

  test("renders every hero string in the selected locale", async ({ page }) => {
    const hero = page.locator("#hero");

    await gotoPage(page, "/pt-br/");

    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(hero.getByRole("heading", { level: 1 })).toHaveText(
      heroCopy["pt-BR"].name,
    );
    await expect(hero).toContainText(heroCopy["pt-BR"].subtitle);
    await expect(hero).toContainText(heroCopy["pt-BR"].supportText);
    await expect(page.locator("#hero-cta")).toHaveText(heroCopy["pt-BR"].cta);
    await expect(hero.locator("#hero-cta + a")).toContainText(
      heroCopy["pt-BR"].seeMyWork,
    );
  });
});
