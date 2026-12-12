import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test, expect } from "@playwright/test";

const read = (file: string): string => readFileSync(resolve(file), "utf8");

test.describe("static hosting artifacts", () => {
  test("builds both locales and a static 404 without a Node server", () => {
    expect(existsSync(resolve("dist/index.html"))).toBe(true);
    expect(existsSync(resolve("dist/pt-br/index.html"))).toBe(true);
    expect(existsSync(resolve("dist/404.html"))).toBe(true);
    expect(existsSync(resolve("dist/pt-br/404/index.html"))).toBe(true);
    expect(existsSync(resolve("dist/scripts/not-found-locale.js"))).toBe(true);
    expect(existsSync(resolve("dist/server/entry.mjs"))).toBe(false);
  });

  test("writes the locale, canonical, and CSP into the static HTML", () => {
    const en = read("dist/index.html");
    const pt = read("dist/pt-br/index.html");

    expect(en).toContain('lang="en"');
    expect(en).toContain('rel="canonical" href="https://mevangelista.com/"');
    expect(en).toMatch(/http-equiv=["']content-security-policy["']/i);
    expect(en).not.toContain("frame-ancestors");

    expect(pt).toContain('lang="pt-BR"');
    expect(pt).toContain(
      'rel="canonical" href="https://mevangelista.com/pt-br/"',
    );
    expect(pt).toMatch(/http-equiv=["']content-security-policy["']/i);
    expect(pt).not.toContain("frame-ancestors");
  });

  test("keeps the hosting redirects, cache, and security rules", () => {
    const htaccess = read("dist/.htaccess");
    const ptHtaccess = read("dist/pt-br/.htaccess");

    expect(htaccess).toContain("ErrorDocument 404 /404.html");
    expect(ptHtaccess).toContain(
      "ErrorDocument 404 /pt-br/404/index.html",
    );
    expect(htaccess).toContain("RedirectMatch 301 ^/pt-br$ /pt-br/");
    expect(htaccess).toContain('X-Content-Type-Options "nosniff"');
    expect(htaccess).toContain('X-Frame-Options "DENY"');
    expect(htaccess).toContain('Referrer-Policy "strict-origin-when-cross-origin"');
    expect(htaccess).toContain(
      'Permissions-Policy "camera=(), microphone=(), geolocation=()"',
    );
    expect(htaccess).toContain('Strict-Transport-Security "max-age=31536000; includeSubDomains"');
    expect(htaccess).toContain('Content-Security-Policy "frame-ancestors \'none\'"');
    expect(htaccess).toContain('Header set Cache-Control "public, max-age=0, must-revalidate"');
    expect(htaccess).toContain(
      'Header set Cache-Control "public, max-age=31536000, immutable" env=IMMUTABLE_ASSET',
    );
  });
});
