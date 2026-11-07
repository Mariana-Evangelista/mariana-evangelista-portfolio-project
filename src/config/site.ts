/**
 * Site-wide constants used by layouts, metadata, robots.txt, and the sitemap.
 * Keeping them in one module prevents the canonical URL and social metadata
 * from drifting apart as the landing page evolves.
 *
 * SEO copy and the base URL come from `page-spec.json`, the single source of
 * truth for page text. Editing the spec updates the rendered metadata without
 * touching this file.
 */

import pageSpec from "../../page-spec.json";

export const site = {
  name: pageSpec.project.name,
  title: pageSpec.seo.title,
  description: pageSpec.seo.description,
  url: pageSpec.project.baseUrl,
  /**
   * The canonical URL is authored in the spec, not derived from the base URL,
   * so a trailing slash or a route alias can never leak into the <head>.
   */
  canonical: pageSpec.seo.canonical,
  locale: "en_US",
  /**
   * The page ships Portuguese copy behind the client-side language switch, so
   * social crawlers are told about the alternate locale of the same URL.
   */
  alternateLocale: "pt_BR",
  language: pageSpec.project.language,
  robots: pageSpec.seo.robots,
  keywords: pageSpec.seo.keywords,
  themeColor: "#011526",
  ogImage: {
    path: "",
    alt: pageSpec.seo.title,
    width: 1200,
    height: 800,
    type: "image/png",
  },
  twitterCard: "summary_large_image",
} as const;

export const absoluteUrl = (path: string): string =>
  new URL(path, site.url).href;
