import type { APIRoute } from "astro";
import { statSync } from "node:fs";
import { resolve } from "node:path";

import { absoluteUrl } from "../config/site";
import { locales } from "../i18n/locale";
import { localePath } from "../i18n/routing";
import type { Locale } from "../types/i18n";

export const prerender = true;

const contentFiles = [
  "src/static-data/site.json",
  "src/static-data/projects.json",
  "src/static-data/copy.json",
];

const contentLastModified = (): string =>
  new Date(
    Math.max(...contentFiles.map((file) => statSync(resolve(file)).mtimeMs)),
  ).toISOString();

const alternateLinks = (): string =>
  [
    `<xhtml:link rel="alternate" hreflang="en" href="${absoluteUrl(localePath("en"))}" />`,
    `<xhtml:link rel="alternate" hreflang="pt-BR" href="${absoluteUrl(localePath("pt-BR"))}" />`,
    `<xhtml:link rel="alternate" hreflang="x-default" href="${absoluteUrl(localePath("en"))}" />`,
  ].join("\n      ");

const urlEntry = (locale: Locale, lastModified: string): string =>
  [
    "  <url>",
    `    <loc>${absoluteUrl(localePath(locale))}</loc>`,
    `    <lastmod>${lastModified}</lastmod>`,
    `      ${alternateLinks()}`,
    "  </url>",
  ].join("\n");

export const GET: APIRoute = () => {
  const lastModified = contentLastModified();
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${locales.map((locale) => urlEntry(locale, lastModified)).join("\n")}
</urlset>
`;

  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
