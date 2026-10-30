import { test, expect } from "@playwright/test";

/**
 * Foundation contract for task-1-1.
 *
 * Guards the design tokens exposed by `src/styles/global.css`: the navy/gold/
 * pale-blue palette, the 8px spacing rhythm, the pill radius, the asset
 * shadow, and the five brand typefaces (plus the import chain that makes them
 * available through the base layout).
 */
test("design tokens are exposed as Tailwind utilities", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);

  const tokens = await page.evaluate(() => {
    const stylesFor = (className: string) => {
      const probe = document.createElement("div");
      probe.className = className;
      probe.style.position = "fixed";
      probe.style.left = "-9999px";
      probe.style.top = "0";
      document.body.appendChild(probe);
      const styles = getComputedStyle(probe);
      const snapshot = {
        backgroundColor: styles.backgroundColor,
        color: styles.color,
        borderRadius: styles.borderRadius,
        boxShadow: styles.boxShadow,
        maxWidth: styles.maxWidth,
        fontFamily: styles.fontFamily,
      };
      probe.remove();
      return snapshot;
    };

    const rootStyles = getComputedStyle(document.documentElement);
    const bodyStyles = getComputedStyle(document.body);
    const surface = stylesFor("bg-surface-canvas text-content-primary");

    return {
      surface,
      bodyBackground: bodyStyles.backgroundColor,
      bodyFont: bodyStyles.fontFamily,
      radius: stylesFor("rounded-pill").borderRadius,
      shadow: stylesFor("shadow-asset").boxShadow,
      maxWidth: stylesFor("max-w-page").maxWidth,
      fonts: {
        display: stylesFor("font-display").fontFamily,
        handwritten: stylesFor("font-handwritten").fontFamily,
        body: stylesFor("font-body").fontFamily,
        ui: stylesFor("font-ui").fontFamily,
        mono: stylesFor("font-mono").fontFamily,
      },
      vars: {
        canvas: rootStyles.getPropertyValue("--color-surface-canvas").trim(),
        canvasMuted: rootStyles.getPropertyValue("--color-surface-canvas-muted").trim(),
        contentMuted: rootStyles.getPropertyValue("--color-content-muted").trim(),
        actionPrimary: rootStyles.getPropertyValue("--color-action-primary").trim(),
        actionHover: rootStyles.getPropertyValue("--color-action-hover").trim(),
        actionPressed: rootStyles.getPropertyValue("--color-action-pressed").trim(),
        technology: rootStyles.getPropertyValue("--color-technology-primary").trim(),
        footerIcon: rootStyles.getPropertyValue("--color-utility-footer-icon").trim(),
        pill: rootStyles.getPropertyValue("--radius-pill").trim(),
        assetShadow: rootStyles.getPropertyValue("--shadow-asset").trim(),
      },
    };
  });

  // Navy canvas and pale-blue content.
  expect(tokens.surface.backgroundColor).toBe("rgb(1, 21, 38)");
  expect(tokens.surface.color).toBe("rgb(223, 239, 248)");
  expect(tokens.bodyBackground).toBe("rgb(1, 21, 38)");

  // Every palette token round-trips through CSS custom properties.
  expect(tokens.vars).toMatchObject({
    canvas: "#011526",
    canvasMuted: "#011526d9",
    contentMuted: "#dfeff8c2",
    actionPrimary: "#cc9c33",
    actionHover: "#d4a84a",
    actionPressed: "#b98c2e",
    technology: "#28a2adde",
    footerIcon: "#828a91",
    pill: "999px",
    assetShadow: "0 4px 4px #00000040",
  });

  // Pill radius, floating-asset shadow, and the 1116px centered column.
  expect(tokens.radius).toBe("999px");
  expect(tokens.shadow).toContain("rgba(0, 0, 0, 0.25) 0px 4px 4px 0px");
  expect(tokens.maxWidth).toBe("1116px");

  // Type families are wired to the brand faces, in order.
  expect(tokens.fonts.display).toContain("BBH Bartle");
  expect(tokens.fonts.handwritten).toContain("Delicious Handrawn");
  expect(tokens.fonts.body).toContain("Josefin Sans");
  expect(tokens.fonts.ui).toContain("Roboto");
  expect(tokens.fonts.mono).toContain("Roboto Mono");
  expect(tokens.bodyFont).toContain("Josefin Sans");
});

test("design tokens keep the 8px spacing rhythm", async ({ page }) => {
  await page.goto("/");

  const spacing = await page.evaluate(() => {
    const read = (className: string) => {
      const el = document.createElement("div");
      el.className = className;
      el.style.position = "fixed";
      el.style.left = "-9999px";
      document.body.appendChild(el);
      const value = getComputedStyle(el).paddingTop;
      el.remove();
      return value;
    };

    return {
      step1: read("p-1"),
      step2: read("p-2"),
      step3: read("p-3"),
      step4: read("p-4"),
      step5: read("p-5"),
      step6: read("p-6"),
      step7: read("p-7"),
    };
  });

  expect(spacing).toEqual({
    step1: "8px",
    step2: "16px",
    step3: "24px",
    step4: "32px",
    step5: "48px",
    step6: "64px",
    step7: "96px",
  });
});

test("all five brand typefaces are available", async ({ page }) => {
  await page.goto("/");

  const families = ["BBH Bartle", "Delicious Handrawn", "Josefin Sans", "Roboto", "Roboto Mono"];
  const loaded = await page.evaluate(async (names) => {
    await Promise.all(names.map((name) => document.fonts.load(`40px "${name}"`)));
    await document.fonts.ready;
    return names.map((name) => ({
      name,
      available: document.fonts.check(`40px "${name}"`),
    }));
  }, families);

  for (const font of loaded) {
    expect(font.available, `${font.name} should be loaded`).toBe(true);
  }
});
