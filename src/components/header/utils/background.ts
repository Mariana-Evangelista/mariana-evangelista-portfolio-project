/**
 * Helpers for the page content that lives outside the fixed header.
 *
 * The full-screen overlay only covers the area below the header, so the rest
 * of the document stays painted but must not accept focus or be announced
 * while the menu is open. Walking up from the header and collecting its
 * siblings keeps this working as sections, separators, and the footer are
 * added later — no section has to remember to register itself.
 */

/** Elements that never contain focusable page content. */
const NON_CONTENT_TAGS = new Set(["SCRIPT", "STYLE", "TEMPLATE"]);

const isContentRegion = (element: Element): element is HTMLElement =>
  element instanceof HTMLElement && !NON_CONTENT_TAGS.has(element.tagName);

/**
 * Every content region that is not part of the header's ancestry.
 *
 * Starting at the header and moving towards `<body>`, each sibling branch is
 * collected once. That covers the `main` landmark, the skip link that precedes
 * the page shell, and any future footer or toast region without hardcoding
 * selectors.
 */
export const getBackgroundRegions = (header: HTMLElement): HTMLElement[] => {
  const regions = new Set<HTMLElement>();
  let branch: HTMLElement | null = header;

  while (branch && branch !== document.body) {
    const parent: HTMLElement | null = branch.parentElement;
    if (!parent) break;

    Array.from(parent.children).forEach((sibling) => {
      if (sibling === branch || !isContentRegion(sibling)) return;
      regions.add(sibling);
    });

    branch = parent;
  }

  return Array.from(regions);
};
