import { test, expect } from "@playwright/test";
import { gotoPage } from "../../utils/navigation";
import { PNG } from "pngjs";
import siteData from "../../../src/static-data/site.json" with { type: "json" };
import { contactMeCopy } from "../../utils/copy";

const { seo } = siteData;

const SECTION_ORDER = [...siteData.sectionOrder];

test.describe("page metadata", () => {
  test.beforeEach(async ({ page }) => {
    await gotoPage(page);
  });

  test("title, description, canonical, robots, and metadata length match the site data", async ({
    page,
  }) => {
    await expect(page).toHaveTitle(seo.title);
    await expect(page).toHaveTitle(
      "Mariana Evangelista - Software Developer & UI/UX Designer",
    );
    await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute(
      "content",
      "Mariana Evangelista",
    );

    expect(seo.title.length).toBeLessThanOrEqual(60);
    expect(seo.translations["pt-BR"].title.length).toBeLessThanOrEqual(60);
    expect(seo.translations["pt-BR"].title).toBe(
      "Mariana Evangelista - Desenvolvedora de Software e UI/UX",
    );

    expect(seo.description.length).toBeGreaterThanOrEqual(150);
    expect(seo.description.length).toBeLessThanOrEqual(160);
    expect(seo.translations["pt-BR"].description.length).toBeGreaterThanOrEqual(
      150,
    );
    expect(
      seo.translations["pt-BR"].description.length,
    ).toBeLessThanOrEqual(160);

    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      seo.description,
    );
    await expect(page.locator('meta[name="keywords"]')).toHaveCount(0);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      seo.robots,
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      seo.canonical,
    );
  });

  test("Open Graph and Twitter cards describe the same page", async ({
    page,
  }) => {
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute(
      "content",
      "website",
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      seo.title,
    );
    await expect(
      page.locator('meta[property="og:description"]'),
    ).toHaveAttribute("content", seo.description);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      seo.canonical,
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image",
    );
    await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute(
      "content",
      seo.title,
    );
  });
});

test.describe("page assembly", () => {
  test("sections render in the reference order", async ({ page }) => {
    await gotoPage(page);

    const sectionIds = await page
      .locator(SECTION_ORDER.map((id) => `#${id}`).join(", "))
      .evaluateAll((elements) => elements.map((element) => element.id));

    expect(sectionIds).toEqual([...SECTION_ORDER]);
  });

  test("the outline has one h1 and never skips a heading level", async ({
    page,
  }) => {
    await gotoPage(page);

    const levels = await page
      .locator("h1, h2, h3, h4, h5, h6")
      .evaluateAll((headings) =>
        headings.map((heading) => Number(heading.tagName.slice(1))),
      );

    expect(levels.filter((level) => level === 1)).toHaveLength(1);
    expect(levels[0]).toBe(1);

    for (let index = 1; index < levels.length; index += 1) {
      expect(
        levels[index],
        `heading ${index + 1} skips a level below ${levels[index - 1]}`,
      ).toBeLessThanOrEqual(levels[index - 1] + 1);
    }
  });
});

test.describe("localized metadata", () => {
  const ptBrUrl = new URL("/pt-br/", seo.canonical).href;

  test("exposes canonical and hreflang alternates for the English route", async ({
    page,
  }) => {
    await gotoPage(page);

    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      seo.canonical,
    );
    await expect(page.locator('link[rel="alternate"]')).toHaveCount(3);
    await expect(page.locator('link[hreflang="en"]')).toHaveAttribute(
      "href",
      seo.canonical,
    );
    await expect(page.locator('link[hreflang="pt-BR"]')).toHaveAttribute(
      "href",
      ptBrUrl,
    );
    await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute(
      "href",
      seo.canonical,
    );
  });

  test("exposes the pt-BR canonical and copy on the localized route", async ({
    page,
  }) => {
    await gotoPage(page, "/pt-br/");

    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      ptBrUrl,
    );
    await expect(page).toHaveTitle(seo.translations["pt-BR"].title);
    await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute(
      "content",
      "Mariana Evangelista",
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      ptBrUrl,
    );
  });

  test("publishes an absolute Open Graph image with stable dimensions", async ({
    page,
  }) => {
    await gotoPage(page);

    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      new URL(seo.ogImage, seo.canonical).href,
    );
    await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute(
      "content",
      "1200",
    );
    await expect(
      page.locator('meta[property="og:image:height"]'),
    ).toHaveAttribute("content", "630");
  });

  test("publishes Person, WebSite, ProfilePage, projects, and services structured data", async ({
    page,
  }) => {
    await gotoPage(page);

    const entries = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((nodes) =>
        nodes.map(
          (node) => JSON.parse(node.textContent ?? "{}") as Record<string, unknown>,
        ),
      );

    expect(entries.map((entry) => entry["@type"])).toEqual([
      "Person",
      "WebSite",
      "ProfilePage",
      "ItemList",
      "OfferCatalog",
    ]);
    expect(entries[0].name).toBe("Mariana Evangelista");
    expect(entries[0].jobTitle).toBe("Software Developer | UI/UX Designer");
    expect(entries[1].name).toBe("Mariana Evangelista");
    expect(entries[2].name).toBe("Mariana Evangelista");
    expect(entries[0].knowsAbout).toEqual(
      expect.arrayContaining(["Astro", "Sanity", "Tailwind CSS", "Accessibility"]),
    );
    expect(entries[0].sameAs).toEqual([
      contactMeCopy.en.github,
      contactMeCopy.en.linkedin,
      contactMeCopy.en.instagram,
    ]);

    const projects = entries[3].itemListElement as Array<{
      item: Record<string, unknown>;
    }>;
    expect(projects).toHaveLength(2);
    expect(projects[0].item.name).toBe("Lume Studio");
    expect(projects[0].item["@id"]).toBe(`${seo.canonical}#lume-studio`);
    expect(projects[1].item.name).toBe("Quimera");
    expect(projects[1].item["@type"]).toBe("SoftwareApplication");
    expect(projects[1].item.applicationCategory).toBe("EducationalApplication");

    const services = entries[4].itemListElement as Array<{
      itemOffered: Record<string, unknown>;
    }>;
    expect(services).toHaveLength(4);
    expect(services[0].itemOffered.name).toBe("Websites");
  });
});

test.describe("crawler files", () => {
  test("the sitemap lists both locales with reciprocal alternates", async ({
    request,
  }) => {
    const response = await request.get("/sitemap.xml");
    const body = await response.text();

    expect(response.status()).toBe(200);
    expect(body).toContain(`<loc>${seo.canonical}</loc>`);
    expect(body).toContain(
      `<loc>${new URL("/pt-br/", seo.canonical).href}</loc>`,
    );
    expect((body.match(/xhtml:link/g) ?? []).length).toBe(6);
  });

  test("robots points crawlers at the sitemap", async ({ request }) => {
    const response = await request.get("/robots.txt");
    const body = await response.text();

    expect(response.status()).toBe(200);
    expect(body).toContain(
      `Sitemap: ${new URL("/sitemap.xml", seo.canonical).href}`,
    );
  });

  test("the manifest exposes the app metadata", async ({ request }) => {
    const response = await request.get("/site.webmanifest");
    const manifest = (await response.json()) as {
      name: string;
      icons: unknown[];
    };

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain(
      "application/manifest+json",
    );
    expect(manifest.name).toBe(siteData.project.name);
    expect(manifest.icons).toHaveLength(3);
  });

  test("serves the Open Graph image at the declared dimensions", async ({
    request,
  }) => {
    const response = await request.get("/og.png");
    const image = PNG.sync.read(await response.body());

    expect(response.status()).toBe(200);
    expect({ width: image.width, height: image.height }).toEqual({
      width: 1200,
      height: 630,
    });
  });

  test("publishes opaque gold app icons", async ({ request }) => {
    const icons = [
      { path: "/icon-192.png", size: 192 },
      { path: "/icon-512.png", size: 512 },
      { path: "/apple-touch-icon.png", size: 180 },
    ];

    for (const { path, size } of icons) {
      const response = await request.get(path);
      const image = PNG.sync.read(await response.body());

      expect(response.status()).toBe(200);
      expect({ width: image.width, height: image.height }).toEqual({
        width: size,
        height: size,
      });

      for (const [x, y] of [
        [0, 0],
        [size - 1, 0],
        [0, size - 1],
        [size - 1, size - 1],
      ]) {
        const index = (image.width * y + x) << 2;
        expect(Array.from(image.data.subarray(index, index + 4))).toEqual([
          204, 156, 51, 255,
        ]);
      }
    }
  });
});
