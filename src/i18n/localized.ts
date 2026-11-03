/**
 * Generic localized rendering helpers.
 *
 * Sections resolve one copy key to the text for the default locale plus the
 * alternate locale in data attributes. The shared locale store rewrites those
 * attributes in place, so no markup is duplicated per language.
 */

import type {
  LocaleCopy,
  LocalizedAriaLabel,
  LocalizedText,
} from "../types/i18n";
import { defaultLocale } from "./locale";

/**
 * Resolves a one-off string pair — a value that is not part of a section copy
 * object, such as the short locale code inside the switcher — to the rendered
 * text plus the attributes the locale store rewrites.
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
