import siteData from "../static-data/site.json";
import type { Locale } from "../types/i18n";

export interface LocalizedSeo {
  title: string;
  description: string;
  keywords: readonly string[];
}

interface SpecSeo {
  title: string;
  description: string;
  canonical?: string;
  keywords: readonly string[];
  translations?: Partial<Record<Locale, Partial<LocalizedSeo>>>;
  ogImage?: string;
  structuredData?: Record<string, unknown>[];
  robots: string;
}

interface SiteAsset {
  id: string;
  path: string;
  alt?: string;
}

const specSeo = siteData.seo as SpecSeo;
const assets = siteData.assets as readonly SiteAsset[];

export const seoFor = (locale: Locale): LocalizedSeo => {
  const translation = specSeo.translations?.[locale];

  return {
    title: translation?.title ?? specSeo.title,
    description: translation?.description ?? specSeo.description,
    keywords: translation?.keywords ?? specSeo.keywords,
  };
};

export const ctaHref = "https://linktr.ee/mevangelista";

export const assetAlt = (assetId: string): string | undefined =>
  assets.find((asset) => asset.id === assetId)?.alt;

export const ogLocale: Record<Locale, string> = {
  en: "en_US",
  "pt-BR": "pt_BR",
};

const baseUrl = specSeo.canonical ?? siteData.project.baseUrl;

if (!baseUrl) {
  throw new Error("site.json: project.baseUrl or seo.canonical is required.");
}

const normalizedUrl = new URL(baseUrl).href;

export const site = {
  name: siteData.project.name,
  url: normalizedUrl,

  canonical: normalizedUrl,
  robots: specSeo.robots,
  themeColor: "#011526",
  ogImage: {
    path: specSeo.ogImage ?? "",
    width: 1200,
    height: 630,
    type: "image/png",
  },
  twitterCard: "summary_large_image",
  structuredData: specSeo.structuredData ?? [],
} as const;

export const siteLanguage = siteData.project.language;

export const sectionOrder = siteData.sectionOrder;

export const absoluteUrl = (path: string): string =>
  new URL(path, site.url).href;
