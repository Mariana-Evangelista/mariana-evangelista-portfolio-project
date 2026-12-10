import { sectionOrder } from "../../../config/site";
import type { PageSectionId } from "../../../types/global";

export const pageSectionIds = [
  "hero",
  "about-me",
  "services",
  "projects",
  "contact-me",
] as const satisfies readonly PageSectionId[];

const isPageSectionId = (id: string): id is PageSectionId =>
  (pageSectionIds as readonly string[]).includes(id);

export const pageSectionOrder: readonly PageSectionId[] = (() => {
  const invalid = sectionOrder.filter((id) => !isPageSectionId(id));

  if (invalid.length > 0) {
    throw new Error(`site.json: unknown page section(s): ${invalid.join(", ")}.`);
  }

  const ordered = sectionOrder.filter(isPageSectionId);
  const missing = pageSectionIds.filter((id) => !ordered.includes(id));

  if (missing.length > 0) {
    throw new Error(`site.json: missing page section(s): ${missing.join(", ")}.`);
  }

  return ordered;
})();
