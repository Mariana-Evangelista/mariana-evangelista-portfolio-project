import type { Page } from "@playwright/test";

interface VisualPageOptions {
  hideHeader?: boolean;
  disableScroll?: boolean;
}

export const prepareVisualPage = async (
  page: Page,
  { hideHeader = true, disableScroll = false }: VisualPageOptions = {},
): Promise<void> => {
  await page.evaluate(
    ({ hideHeader, disableScroll }) => {
      if (hideHeader) {
        const header = document.getElementById("header");
        if (header) header.style.visibility = "hidden";
      }

      if (disableScroll) {
        document.documentElement.style.scrollBehavior = "auto";
      }
    },
    { hideHeader, disableScroll },
  );
};
