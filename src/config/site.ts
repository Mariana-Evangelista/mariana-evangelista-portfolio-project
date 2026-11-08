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
  keywords: readonly string[];
  translations?: Partial<Record<Locale, Partial<LocalizedSeo>>>;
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

export const site = {
  name: pageSpec.project.name,
  url: pageSpec.project.baseUrl,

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
