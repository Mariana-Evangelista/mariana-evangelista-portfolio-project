/**
 * Per-section copy registry.
 *
 * Every section owns a `LocaleCopy<T>` object (both locales side by side) and
 * registers it under its section id here. Components read from this registry
 * through `localizedText` / `localizedAria`, which render the default locale
 * and carry the other one in data attributes for the client-side store. No
 * section duplicates its markup per language and no string is hardcoded in a
 * template.
 */

import type {
  LocaleCopy,
  LocalizedAriaLabel,
  LocalizedText,
} from "../types/i18n";
import { alternateLocale, defaultLocale } from "./locale";
import { headerCopy, headerNav } from "./header";
import { heroCopy } from "./hero";

/** Copy of every section, keyed by section id. */
export const copy = {
  header: headerCopy,
  hero: heroCopy,
} as const;

/** A section that ships copy through this registry. */
export type SectionId = keyof typeof copy;

/** Section copy in the default locale, rendered into the HTML. */
export const copyFor = <T extends SectionId>(section: T) => copy[section];

/**
 * Resolves a one-off string pair — a value that is not part of a section copy
 * object, such as the short locale code inside the switcher — to the rendered
 * text plus the attributes the locale store rewrites. Keeping this on the same
 * contract as `localizedText` means the switcher needs no bespoke update path.
 */
export function localizedPair(en: string, ptBR: string): LocalizedText {
  return {
    text: defaultLocale === "en" ? en : ptBR,
    attrs: {
      "data-i18n-en": en,
      "data-i18n-pt-br": ptBR,
    },
  };
}

/**
 * Resolves one copy key to its rendered text plus the attributes the locale
 * store rewrites. Rendering happens in `defaultLocale`; the alternate locale
 * waits in `data-i18n-pt-br` / `data-i18n-en`.
 */
export function localizedText<T extends { [K in keyof T]: string }>(
  source: LocaleCopy<T>,
  key: keyof T & string,
): LocalizedText {
  return localizedPair(source.en[key], source["pt-BR"][key]);
}

/** Same contract for accessible names, which have no visible text. */
export function localizedAria(en: string, ptBR: string): LocalizedAriaLabel {
  return {
    label: defaultLocale === "en" ? en : ptBR,
    attrs: {
      "data-i18n-aria-en": en,
      "data-i18n-aria-pt-br": ptBR,
    },
  };
}

/** Header copy rendered into the HTML and the locale it toggles to. */
export const headerText = copy.header[defaultLocale];
export const headerTextAlt = copy.header[alternateLocale];

/** Nav entries resolved to href + localized text, ready to render. */
export const headerLinks = headerNav.map((item) => ({
  href: item.href,
  ...localizedText(copy.header, item.key),
}));
