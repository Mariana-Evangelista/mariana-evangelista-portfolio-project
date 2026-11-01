/**
 * Single entry point for copy.
 *
 * Owns the locale configuration and the helpers that render copy in the
 * default locale while carrying the other one in data attributes. Each section
 * imports its own copy module (`./header`, and later `./hero`, ...) and this
 * module organizes them in one place, so components never reach into a section
 * file directly.
 */

import type {
  Locale,
  LocaleCopy,
  LocalizedAriaLabel,
  LocalizedText,
} from "../types/i18n";
import { headerCopy, headerNav } from "./header";

export const locales = ["en", "pt-BR"] as const satisfies readonly Locale[];

export const defaultLocale: Locale = "en";

/** The locale the switcher toggles to, i.e. the one that is not default. */
export const alternateLocale: Locale =
  defaultLocale === "en" ? "pt-BR" : "en";

/** Copy of every section, keyed by section id. */
export const copy = {
  header: headerCopy,
};

/** Header copy rendered into the HTML and the locale it toggles to. */
export const headerText = copy.header[defaultLocale];
export const headerTextAlt = copy.header[alternateLocale];

/** Resolves one copy key to its visible text plus the switcher attributes. */
export function localizedText<T extends { [K in keyof T]: string }>(
  source: LocaleCopy<T>,
  key: keyof T & string,
): LocalizedText {
  return {
    text: source[defaultLocale][key],
    attrs: {
      "data-i18n-en": source[defaultLocale][key],
      "data-i18n-pt-br": source[alternateLocale][key],
    },
  };
}

/** Same contract for accessible names, which have no visible text. */
export function localizedAria(en: string, ptBR: string): LocalizedAriaLabel {
  return {
    label: en,
    attrs: {
      "data-i18n-aria-en": en,
      "data-i18n-aria-pt-br": ptBR,
    },
  };
}

/** Nav entries resolved to href + localized text, ready to render. */
export const headerLinks = headerNav.map((item) => ({
  href: item.href,
  ...localizedText(copy.header, item.key),
}));
