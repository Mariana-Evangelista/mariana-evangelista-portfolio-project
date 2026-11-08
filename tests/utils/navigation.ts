import type { Page } from "@playwright/test";
import { waitForFonts } from "./stability";

export const gotoPage = async (
  page: Page,
  path = "/",
): Promise<Awaited<ReturnType<Page["goto"]>>> => {
  const response = await page.goto(path, { waitUntil: "domcontentloaded" });
  await waitForFonts(page);

  return response;
};
