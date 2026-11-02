import { test, expect } from "@playwright/test";

/**
 * Hero slice contract (task 4.1).
 *
 * Covers the composition the slice owns: the sketched greeting, the single
 * top-level heading, the role/subtitle/support copy, and the primary/secondary
 * action pair — all wired to the shared locale store and styled from the
 * brand action tokens.
 */
test.describe("hero", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
  });

  test("renders the greeting, headline, role, and support copy", async ({
    page,
  }) => {
    const hero = page.locator("#hero");
    await expect(hero).toBeVisible();

    await expect(hero.getByRole("img")).toHaveAttribute(
      "alt",
      "A sketch-style Illustration thought bubble with the text 'Hello World! I'm'",
    );

    // The hero owns the document's only top-level heading.
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(hero.getByRole("heading", { level: 1 })).toHaveText(
      "Mariana Evangelista",
    );

    const headline = hero.getByRole("heading", { level: 1 });
    await expect(headline).toHaveCSS("font-family", /BBH Bartle/);
    await expect(headline).toHaveCSS("color", "rgb(204, 156, 51)");

    await expect(hero).toContainText(
      "Software Developer | UI/UX Designer",
    );
    await expect(hero).toContainText(
      "Building unique solutions that convert with creativity.",
    );
    await expect(hero).toContainText("I'll help you bring your ideas to life.");
  });

  test("pairs the primary CTA with the secondary work link", async ({
    page,
  }) => {
    const cta = page.locator("#hero-cta");
    await expect(cta).toBeVisible();
    await expect(cta).toHaveAttribute("href", "#contact-me");
    await expect(cta).toHaveText("Let's Talk!");
    await expect(cta).toHaveCSS("background-color", "rgb(204, 156, 51)");

    const secondary = page.locator("#hero-cta + a");
    await expect(secondary).toHaveAttribute("href", "#projects");
    await expect(secondary).toContainText("See my work");

    // The CTA is above the fold on the reference desktop viewport.
    const box = await cta.boundingBox();
    const viewport = page.viewportSize();
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(
      viewport?.height ?? 0,
    );
  });

  test("hover and focus follow the action tokens", async ({
    page,
  }, testInfo) => {
    // Touch (mobile/tablet) profiles have no hover state and no sequential
    // keyboard focus, so this contract runs on the desktop profile.
    test.skip(
      testInfo.project.name !== "desktop",
      "Pointer hover and Tab focus are desktop interactions.",
    );

    const cta = page.locator("#hero-cta");

    // Tailwind emits the hover variant behind `@media (hover: hover)`.
    await cta.hover();
    await expect(cta).toHaveCSS("background-color", "rgb(212, 168, 74)");

    // Reach the pill with the keyboard so `:focus-visible` applies.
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

  test("swaps every hero string between en and pt-BR", async ({ page }) => {
    const hero = page.locator("#hero");
    const toggle = page.locator("#language-toggle");

    await toggle.click();

    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(hero.getByRole("heading", { level: 1 })).toHaveText(
      "Mariana Evangelista",
    );
    await expect(hero).toContainText(
      "Construindo soluções únicas que convertem com criatividade.",
    );
    await expect(hero).toContainText(
      "Eu te ajudo a transformar suas ideias em realidade.",
    );
    await expect(page.locator("#hero-cta")).toHaveText("Vamos conversar!");
    await expect(hero.locator("#hero-cta + a")).toContainText(
      "Conheça meu trabalho",
    );
  });
});
