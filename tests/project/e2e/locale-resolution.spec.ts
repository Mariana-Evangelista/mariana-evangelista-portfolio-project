import { test, expect } from "@playwright/test";

import siteData from "../../../src/static-data/site.json" with { type: "json" };
import { LOCALE_COOKIE_NAME } from "../../../src/i18n/request-locale";
import { headerCopy } from "../../utils/copy";

const { seo } = siteData;
const seoPt = seo.translations["pt-BR"];

const titleOf = (html: string): string | undefined =>
  html
    .match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1]
    ?.replace(/&amp;/g, "&");

test.describe("server-side locale routing", () => {
  test("serves English on the root route even for a Portuguese browser", async ({
    request,
  }) => {
    const response = await request.get("/", {
      headers: { "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.8" },
      maxRedirects: 0,
    });
    const html = await response.text();

    expect(response.status()).toBe(200);
    expect(response.headers()["content-language"]).toBe("en");
    expect(html).toContain('lang="en"');
    expect(titleOf(html)).toBe(seo.title);
    expect(html).toContain(`content="${seo.description}"`);
  });

  test("serves English on the root route for an English browser", async ({
    request,
  }) => {
    const response = await request.get("/", {
      headers: { "Accept-Language": "en-US,en;q=0.9" },
    });
    const html = await response.text();

    expect(response.headers()["content-language"]).toBe("en");
    expect(html).toContain('lang="en"');
    expect(titleOf(html)).toBe(seo.title);
    expect(html).toContain(`content="${seo.description}"`);
  });

  test("keeps the English root even with a saved pt-BR cookie", async ({
    request,
  }) => {
    const response = await request.get("/", {
      headers: {
        "Accept-Language": "en-US,en;q=0.9",
        Cookie: `${LOCALE_COOKIE_NAME}=pt-BR`,
      },
      maxRedirects: 0,
    });
    const html = await response.text();

    expect(response.status()).toBe(200);
    expect(response.headers()["content-language"]).toBe("en");
    expect(html).toContain('lang="en"');
    expect(titleOf(html)).toBe(seo.title);
  });

  test("serves the pt-BR route regardless of the browser language", async ({
    request,
  }) => {
    const response = await request.get("/pt-br/", {
      headers: { "Accept-Language": "en-US,en;q=0.9" },
    });
    const html = await response.text();

    expect(response.headers()["content-language"]).toBe("pt-BR");
    expect(html).toContain('lang="pt-BR"');
    expect(titleOf(html)).toBe(seoPt.title);
    expect(html).toContain(`content="${seoPt.description}"`);
    expect(html).toContain('property="og:locale" content="pt_BR"');
    expect(html).toContain(headerCopy["pt-BR"].aboutMe);
  });

  test("redirects the unprefixed pt-BR route to its canonical URL", async ({
    request,
  }) => {
    const response = await request.get("/pt-br", { maxRedirects: 0 });

    expect(response.status()).toBe(301);
    expect(response.headers()["location"]).toBe("/pt-br/");
  });

  test("falls back to English for an unsupported browser language", async ({
    request,
  }) => {
    const response = await request.get("/", {
      headers: { "Accept-Language": "de-DE,de;q=0.9" },
    });
    const html = await response.text();

    expect(response.headers()["content-language"]).toBe("en");
    expect(html).toContain('lang="en"');
    expect(titleOf(html)).toBe(seo.title);
  });
});
