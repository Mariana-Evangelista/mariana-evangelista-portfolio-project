/**
 * Section order for the landing route.
 *
 * `page-spec.json` declares every section with its reference reading order, so
 * the route derives the sequence from the spec instead of keeping a second,
 * manually sorted list in a component. The helper only keeps the content
 * sections: the header and footer are page chrome owned by the layout.
 *
 * The contract fails loudly at build time when the spec drops a content
 * section, so a missing slice can never silently ship as an incomplete page.
 */

import pageSpec from "../../../../page-spec.json";
import type { ContentSectionEntry, PageSectionId } from "../../../types/global";

/** Content sections the route knows how to render. */
export const pageSectionIds = [
  "hero",
  "about-me",
  "services",
  "projects",
  "contact-me",
] as const satisfies readonly PageSectionId[];

const sectionEntries = pageSpec.content
  .sections as readonly ContentSectionEntry[];

const isPageSectionId = (id: string): id is PageSectionId =>
  (pageSectionIds as readonly string[]).includes(id);

/**
 * Content sections in the order authored in `page-spec.json`.
 *
 * Throws when the spec is missing one of the ids the route renders, naming the
 * absent sections so the fix is obvious from the build log.
 */
export const pageSectionOrder: readonly PageSectionId[] = (() => {
  const ordered = [...sectionEntries]
    .filter((entry) => isPageSectionId(entry.id))
    .sort((left, right) => left.order - right.order)
    .map((entry) => entry.id as PageSectionId);

  const missing = pageSectionIds.filter((id) => !ordered.includes(id));

  if (missing.length > 0) {
    throw new Error(
      `page-spec.json: missing content section(s): ${missing.join(", ")}.`,
    );
  }

  return ordered;
})();
