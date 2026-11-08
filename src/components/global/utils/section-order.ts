import pageSpec from "../../../../page-spec.json";
import type { ContentSectionEntry, PageSectionId } from "../../../types/global";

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
