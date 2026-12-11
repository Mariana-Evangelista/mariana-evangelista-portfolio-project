import type { AstroGlobal } from "astro";

import type { Locale } from "../types/i18n";
import { isLocale } from "./locale";

export const setPageLocale = (astro: AstroGlobal, locale: Locale): void => {
  astro.locals.locale = locale;
};

export const getPageLocale = (astro: AstroGlobal): Locale => {
  const locale = astro.locals.locale;

  if (!isLocale(locale)) {
    throw new Error("Page locale was not set before rendering.");
  }

  return locale;
};
