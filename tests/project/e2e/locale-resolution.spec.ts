import { test, expect } from "@playwright/test";

import pageSpec from "../../../page-spec.json" with { type: "json" };
import { LOCALE_COOKIE_NAME } from "../../../src/i18n/request-locale";
import { headerCopy } from "../../utils/copy";

/**
 * Locale resolution contract.
 *
 * The language must be decided on the server, before the document is sent, so
 * the first paint never shows the wrong language. These checks inspect the raw
 * HTML response (no client JavaScript) to prove the rendered markup — body copy
 * and SEO metadata alike — already follows the negotiated locale.
 */

const { seo } = pageSpec;
const seoPt = seo.translations["pt-BR"];

/** Reads the rendered title, ignoring the localization data attributes. */
const titleOf = (html: string): string | undefined =>
  html.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1];

test.describe("server-side locale resolution", () => {
  test("uses the browser language when no choice was saved", async ({
    request,
  }) => {
    const response = await request.get("/", {
      headers: { "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.8" },
    });
    const html = await response.text();

    expect(response.headers()["content-language"]).toBe("pt-BR");
    expect(response.headers().vary).toContain("Accept-Language");
    expect(html).toContain('lang="pt-BR"');
    expect(titleOf(html)).toBe(seoPt.title);
    expect(html).toContain(`content="${seoPt.description}"`);
    expect(html).toContain('property="og:locale" content="pt_BR"');
    expect(html).toContain(headerCopy["pt-BR"].aboutMe);
  });

  test("prefers the saved cookie over the browser language", async ({
    request,
  }) => {
    const response = await request.get("/", {
      headers: {
        "Accept-Language": "en-US,en;q=0.9",
        Cookie: `${LOCALE_COOKIE_NAME}=pt-BR`,
      },
    });
    const html = await response.text();

    expect(response.headers()["content-language"]).toBe("pt-BR");
    expect(html).toContain('lang="pt-BR"');
    expect(titleOf(html)).toBe(seoPt.title);
    expect(html).toContain('property="og:locale" content="pt_BR"');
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
    expect(html).toContain('property="og:locale" content="en_US"');
  });
});
