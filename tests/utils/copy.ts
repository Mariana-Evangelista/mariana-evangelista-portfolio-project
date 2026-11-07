import pageSpec from "../../page-spec.json" with { type: "json" };

/** Short codes rendered inside the language switcher. */
export { localeCodes } from "../../src/i18n/locale";

/**
 * Copy expectations for the project e2e specs.
 *
 * Tests read visible strings from `page-spec.json` instead of repeating them,
 * so changing a sentence in the spec is a one-place edit for production code
 * and its contracts alike.
 */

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

/**
 * Accessible name declared for an asset in `page-spec.json`.
 *
 * Tests that look a logo or illustration up by role read its name from here
 * instead of repeating the string, so editing the spec updates the contract.
 */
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
