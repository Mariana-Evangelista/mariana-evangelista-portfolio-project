/**
 * Site-wide constants used by layouts, metadata, robots.txt, and the sitemap.
 * Keeping them in one module prevents the canonical URL and social metadata
 * from drifting apart as the landing page evolves.
 *
 * SEO copy and the base URL come from `page-spec.json`, the single source of
 * truth for page text. The spec keeps the default-language copy in the flat
 * fields and the translations under `seo.translations`, so the metadata can
 * follow the language resolved for the request.
 */

import pageSpec from "../../page-spec.json";
import type { Locale } from "../types/i18n";

/** SEO fields that change with the document language. */
export interface LocalizedSeo {
  title: string;
  description: string;
  keywords: readonly string[];
}

/** Flat spec shape plus the optional per-locale translations. */
interface SpecSeo {
  title: string;
  description: string;
  keywords: readonly string[];
  translations?: Partial<Record<Locale, Partial<LocalizedSeo>>>;
}

const specSeo = pageSpec.seo as SpecSeo;

/** Resolves the SEO copy for `locale`, falling back to the default copy. */
export const seoFor = (locale: Locale): LocalizedSeo => {
  const translation = specSeo.translations?.[locale];

  return {
    title: translation?.title ?? specSeo.title,
    description: translation?.description ?? specSeo.description,
    keywords: translation?.keywords ?? specSeo.keywords,
  };
};

/** Open Graph locale tag for each supported document language. */
export const ogLocale: Record<Locale, string> = {
  en: "en_US",
  "pt-BR": "pt_BR",
};

export const site = {
  name: pageSpec.project.name,
  url: pageSpec.project.baseUrl,
  /**
   * The canonical URL is authored in the spec, not derived from the base URL,
   * so a trailing slash or a route alias can never leak into the <head>.
   */
  canonical: pageSpec.seo.canonical,
  robots: pageSpec.seo.robots,
  themeColor: "#011526",
  ogImage: {
    path: "",
    width: 1200,
    height: 800,
    type: "image/png",
  },
  twitterCard: "summary_large_image",
} as const;

export const absoluteUrl = (path: string): string =>
  new URL(path, site.url).href;
