import copyData from "../../src/static-data/copy.json" with { type: "json" };
import siteData from "../../src/static-data/site.json" with { type: "json" };

export { localeCodes } from "../../src/i18n/locale";

type Locale = "en" | "pt-BR";
type SectionCopy = Record<Locale, Record<string, string>>;

interface SiteAsset {
  id: string;
  path: string;
  alt?: string;
}

const sections = copyData.sections as unknown as Record<string, SectionCopy>;
const assets = siteData.assets as unknown as readonly SiteAsset[];

export const sectionCopy = (sectionId: string): SectionCopy => {
  const section = sections[sectionId];

  if (!section) {
    throw new Error(`copy.json has no copy for section "${sectionId}".`);
  }

  return section;
};

export const assetAlt = (assetId: string): string => {
  const asset = assets.find((entry) => entry.id === assetId);

  if (!asset?.alt) {
    throw new Error(`site.json has no alt for asset "${assetId}".`);
  }

  return asset.alt;
};

export const logoAlt = assetAlt("header-footer-logo");

export const heroCopy = sectionCopy("hero");
export const headerCopy = sectionCopy("header");
export const aboutMeCopy = sectionCopy("about-me");
export const servicesCopy = sectionCopy("services");
export const projectsCopy = sectionCopy("projects");
export const contactMeCopy = sectionCopy("contact-me");
export const footerCopy = sectionCopy("footer");

export interface NotFoundCopy {
  title: string;
  message: string;
  cta: string;
}

export const notFoundCopy = copyData.notFound as unknown as Record<
  Locale,
  NotFoundCopy
>;
