import { test, expect } from "@playwright/test";
import fg from "fast-glob";
import { readFileSync } from "node:fs";

import pageSpec from "../../../page-spec.json" with { type: "json" };

/**
 * Foundation contract for task-1-1.
 *
 * `page-spec.json` is the single source of truth for the brand tokens. This
 * spec guards that every declared color, type family, spacing step, and shadow
 * is exposed by `src/styles/global.css` as a Tailwind theme token/utility, and
 * that components stay on the relative (rem-based) 8px scale.
 */

const brandTokens = pageSpec.brand.tokens;
const colorTokens = brandTokens.colors as Record<string, string>;
const typographyTokens = brandTokens.typography as Record<string, string>;
const spacingTokens = brandTokens.spacing as Record<string, string>;
const shadowTokens = brandTokens.shadows as Record<string, string>;
const spacingSteps = Object.keys(spacingTokens);

const firstFamily = (value: string): string => value.split(",")[0].trim();

const normalize = (value: string): string =>
  value.replace(/["']/g, "").replace(/\s+/g, " ").trim();

const remToPx = (value: string): string => `${Number.parseFloat(value) * 16}px`;

test("brand palette tokens map to Tailwind utilities", async ({ page }) => {
  await page.goto("/");

  const result = await page.evaluate((colors) => {
    const probe = (className: string) => {
      const el = document.createElement("div");
      el.className = className;
      el.style.position = "fixed";
      el.style.left = "-9999px";
      el.style.top = "0";
      document.body.appendChild(el);
      const styles = getComputedStyle(el);
      const snapshot = {
        backgroundColor: styles.backgroundColor,
        color: styles.color,
      };
      el.remove();
      return snapshot;
    };

    // Let the browser serialize the reference value so alpha hex colors and
    // the utility output are compared in the same format.
    const expected = (property: "backgroundColor" | "color", value: string) => {
      const el = document.createElement("div");
      el.style[property] = value;
      el.style.position = "fixed";
      el.style.left = "-9999px";
      document.body.appendChild(el);
      const computed = getComputedStyle(el)[property];
      el.remove();
      return computed;
    };

    const root = getComputedStyle(document.documentElement);
    const body = getComputedStyle(document.body);

    return {
      bodyBackground: body.backgroundColor,
      bodyColor: body.color,
      bodyFont: body.fontFamily,
      colors: Object.fromEntries(
        Object.entries(colors).map(([name, hex]) => {
          const content = name.startsWith("content-");
          const property = content ? "color" : "backgroundColor";
          return [
            name,
            {
              variable: root.getPropertyValue(`--color-${name}`).trim(),
              utility: probe(`${content ? "text" : "bg"}-${name}`)[property],
              expected: expected(property, hex),
            },
          ];
        }),
      ),
    };
  }, colorTokens);

  // Navy canvas and pale-blue content on the document defaults.
  expect(result.bodyBackground).toBe("rgb(1, 21, 38)");
  expect(result.bodyColor).toBe("rgb(223, 239, 248)");
  expect(result.bodyFont).toContain("Josefin Sans");

  // Every palette token round-trips through CSS custom properties and a
  // matching Tailwind utility.
  for (const [name, hex] of Object.entries(colorTokens)) {
    const token = result.colors[name];

    expect(token, `color token ${name}`).toBeDefined();
    expect(token.variable, `--color-${name}`).toBe(hex.toLowerCase());
    expect(token.utility, `${name} utility`).toBe(token.expected);
  }
});

test("spacing tokens keep the 8px rhythm in rem", async ({ page }) => {
  await page.goto("/");

  const result = await page.evaluate((steps) => {
    const root = getComputedStyle(document.documentElement);
    const readPadding = (className: string) => {
      const el = document.createElement("div");
      el.className = className;
      el.style.position = "fixed";
      el.style.left = "-9999px";
      document.body.appendChild(el);
      const value = getComputedStyle(el).paddingTop;
      el.remove();
      return value;
    };

    return Object.fromEntries(
      steps.map((step) => [
        step,
        {
          variable: root.getPropertyValue(`--spacing-${step}`).trim(),
          padding: readPadding(`p-${step}`),
        },
      ]),
    );
  }, spacingSteps);

  for (const step of spacingSteps) {
    const token = spacingTokens[step];

    // Tokens are declared in rem, never in fixed pixels. The production
    // build minifies `0.5rem` to `.5rem`, so compare numerically.
    expect(Number.parseFloat(result[step].variable), `--spacing-${step}`).toBe(
      Number.parseFloat(token),
    );
    expect(result[step].variable.endsWith("rem"), `--spacing-${step}`).toBe(true);

    // The computed utility still lands on the designed 8px step.
    expect(result[step].padding, `p-${step}`).toBe(remToPx(token));
  }
});

test("asset shadow and layout width tokens are exposed", async ({ page }) => {
  await page.goto("/");

  const result = await page.evaluate(() => {
    const read = (className: string, property: "boxShadow" | "maxWidth") => {
      const el = document.createElement("div");
      el.className = className;
      el.style.position = "fixed";
      el.style.left = "-9999px";
      document.body.appendChild(el);
      const value = getComputedStyle(el)[property];
      el.remove();
      return value;
    };

    const root = getComputedStyle(document.documentElement);

    return {
      shadowVariable: root.getPropertyValue("--shadow-asset").trim(),
      shadow: read("shadow-asset", "boxShadow"),
      maxWidth: read("max-w-7xl", "maxWidth"),
      contentWidth: read("max-w-content", "maxWidth"),
      headerWidth: read("max-w-header", "maxWidth"),
    };
  });

  const remLengths = (value: string) =>
    (value.match(/-?(?:\d+|\d*\.\d+)rem/g) ?? []).map((length) =>
      Number.parseFloat(length),
    );

  expect(result.shadowVariable).not.toContain("px");
  expect(remLengths(result.shadowVariable).length).toBeGreaterThan(0);
  expect(remLengths(result.shadowVariable)).toEqual(
    remLengths(shadowTokens.asset),
  );
  expect(result.shadow).toContain("rgba(0, 0, 0, 0.25) 0px 4px 4px 0px");
  // The legacy 7xl token stays available, while the page owns a 1440px content
  // column and a slightly wider 1512px header row.
  expect(result.maxWidth).toBe("1280px");
  expect(result.contentWidth).toBe("1440px");
  expect(result.headerWidth).toBe("1512px");
});

test("all five brand typefaces are available", async ({ page }) => {
  await page.goto("/");

  const families = pageSpec.brand.fonts;

  // Font loading is asynchronous and can still be settling while the suite
  // runs in parallel, so wait until every face is genuinely available before
  // probing the computed typography.
  await page.waitForFunction(
    async (names: string[]) => {
      await Promise.all(
        names.map((name) => document.fonts.load(`40px "${name}"`)),
      );
      await document.fonts.ready;
      return names.every((name) => document.fonts.check(`40px "${name}"`));
    },
    families,
    { timeout: 15_000 },
  );

  const result = await page.evaluate(
    async ({ families, typography }) => {
      await Promise.all(
        families.map((name) => document.fonts.load(`40px "${name}"`)),
      );
      await document.fonts.ready;

      const root = getComputedStyle(document.documentElement);
      const readFamily = (className: string) => {
        const el = document.createElement("div");
        el.className = className;
        el.style.position = "fixed";
        el.style.left = "-9999px";
        document.body.appendChild(el);
        const value = getComputedStyle(el).fontFamily;
        el.remove();
        return value;
      };

      return {
        loaded: families.map((name) => ({
          name,
          available: document.fonts.check(`40px "${name}"`),
        })),
        tokens: Object.fromEntries(
          Object.keys(typography).map((key) => [
            key,
            {
              variable: root.getPropertyValue(`--font-${key}`).trim(),
              utility: readFamily(`font-${key}`),
            },
          ]),
        ),
      };
    },
    { families, typography: typographyTokens },
  );

  for (const font of result.loaded) {
    expect(font.available, `${font.name} should be loaded`).toBe(true);
  }

  for (const [key, value] of Object.entries(typographyTokens)) {
    const family = firstFamily(value);

    expect(normalize(result.tokens[key].variable), `--font-${key}`).toContain(
      family,
    );
    expect(result.tokens[key].utility, `font-${key}`).toContain(family);
  }
});

test("source code only uses relative measurements on the token scale", async () => {
  const files = await fg(["src/**/*.{astro,tsx,jsx}"], { cwd: process.cwd() });

  // Any fixed pixel arbitrary value, e.g. h-[38px], is off-contract.
  const arbitraryPx = /\[[^\]]*\d+(?:\.\d+)?px[^\]]*\]/g;
  // Numeric spacing utilities resolve either from the named token (`p-5` is
  // `--spacing-5`) or from the linear scale (`h-12` is 12 × `--spacing`). The
  // named steps are not evenly spaced (p-7 is 96px while p-8 is 64px), so a
  // utility is only on-contract when its resolved length matches a declared
  // step: h-12 is fine because 12 × 0.5rem is the step-7 value, while p-9 is
  // not because 4.5rem is not on the scale.
  const spacingUtility =
    /(?:^|[\s"'`:{(])(?:-)?(?:h|w|size|min-h|min-w|max-h|max-w|p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml|gap|gap-x|gap-y|space-x|space-y|top|right|bottom|left|inset|inset-x|inset-y|scroll-pt|scroll-mt)-(\d+)\b/g;
  // Tokens that were removed from the theme and must not come back.
  const removedToken = /\b(?:rounded-pill|max-w-page|radius-pill|container-page)\b/g;

  const spacingBase = Number.parseFloat(
    /--spacing:\s*([\d.]+)rem/.exec(
      readFileSync("src/styles/global.css", "utf8"),
    )?.[1] ?? "0.5",
  );
  const tokenLengths = new Set(
    Object.values(spacingTokens).map((value) => Number.parseFloat(value)),
  );
  const lengthFor = (step: number): number =>
    Number.parseFloat(
      spacingTokens[String(step)] ?? String(step * spacingBase),
    );

  const violations: string[] = [];

  for (const file of files) {
    const source = readFileSync(file, "utf8");

    for (const match of source.matchAll(arbitraryPx)) {
      violations.push(`${file}: fixed pixel value "${match[0]}"`);
    }

    for (const match of source.matchAll(spacingUtility)) {
      const step = Number(match[1]);
      if (step !== 0 && !tokenLengths.has(lengthFor(step))) {
        violations.push(`${file}: off-scale spacing "${match[0].trim()}"`);
      }
    }

    for (const match of source.matchAll(removedToken)) {
      violations.push(`${file}: removed token "${match[0]}"`);
    }
  }

  expect(violations, violations.join("\n")).toEqual([]);
});
