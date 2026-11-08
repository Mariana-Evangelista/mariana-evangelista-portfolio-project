const NON_CONTENT_TAGS = new Set(["SCRIPT", "STYLE", "TEMPLATE"]);

const isContentRegion = (element: Element): element is HTMLElement =>
  element instanceof HTMLElement && !NON_CONTENT_TAGS.has(element.tagName);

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
