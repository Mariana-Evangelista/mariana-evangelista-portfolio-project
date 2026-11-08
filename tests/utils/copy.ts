import pageSpec from "../../page-spec.json" with { type: "json" };

export { localeCodes } from "../../src/i18n/locale";

type Locale = "en" | "pt-BR";
type SectionCopy = Record<Locale, Record<string, string>>;

interface SpecSection {
  id: string;
  copy?: SectionCopy;
}

interface SpecAsset {
  id: string;
  alt?: string;
}

const sections = pageSpec.content
  .sections as unknown as readonly SpecSection[];
const assets = pageSpec.assets as unknown as readonly SpecAsset[];

export const sectionCopy = (sectionId: string): SectionCopy => {
  const section = sections.find((entry) => entry.id === sectionId);

  if (!section?.copy) {
    throw new Error(`page-spec.json has no copy for section "${sectionId}".`);
  }

  return section.copy;
};

export const assetAlt = (assetId: string): string => {
  const asset = assets.find((entry) => entry.id === assetId);

  if (!asset?.alt) {
    throw new Error(`page-spec.json has no alt for asset "${assetId}".`);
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
  heading: string;
  message: string;
  cta: string;
}

export const notFoundCopy = pageSpec.notFound.copy as Record<
  Locale,
  NotFoundCopy
>;
