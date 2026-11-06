import pageSpec from "../../page-spec.json" with { type: "json" };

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

const sections = pageSpec.content
  .sections as unknown as readonly SpecSection[];

export const sectionCopy = (sectionId: string): SectionCopy => {
  const section = sections.find((entry) => entry.id === sectionId);

  if (!section?.copy) {
    throw new Error(`page-spec.json has no copy for section "${sectionId}".`);
  }

  return section.copy;
};

export const heroCopy = sectionCopy("hero");
export const headerCopy = sectionCopy("header");
export const aboutMeCopy = sectionCopy("about-me");
export const servicesCopy = sectionCopy("services");
export const projectsCopy = sectionCopy("projects");
export const contactMeCopy = sectionCopy("contact-me");
export const footerCopy = sectionCopy("footer");
