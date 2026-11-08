import pageSpec from "../../page-spec.json";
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

const specSeo = pageSpec.seo as SpecSeo;

export const seoFor = (locale: Locale): LocalizedSeo => {
  const translation = specSeo.translations?.[locale];

  return {
    title: translation?.title ?? specSeo.title,
    description: translation?.description ?? specSeo.description,
    keywords: translation?.keywords ?? specSeo.keywords,
  };
};

export const ogLocale: Record<Locale, string> = {
  en: "en_US",
  "pt-BR": "pt_BR",
};

const baseUrl = specSeo.canonical ?? pageSpec.project.baseUrl;

if (!baseUrl) {
  throw new Error("page-spec.json: project.baseUrl or seo.canonical is required.");
}

const normalizedUrl = new URL(baseUrl).href;

export const site = {
  name: pageSpec.project.name,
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

export const absoluteUrl = (path: string): string =>
  new URL(path, site.url).href;
