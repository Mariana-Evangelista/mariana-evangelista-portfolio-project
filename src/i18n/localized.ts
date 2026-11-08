/**
 * Generic localized rendering helpers.
 *
 * Sections resolve one copy key to the text for the active locale plus the
 * alternate locale in data attributes. The server passes the request locale so
 * the first paint is already in the visitor's language; the shared locale
 * store then rewrites those attributes in place when the switcher is used.
 */

import type {
  Locale,
  LocaleCopy,
  LocalizedAriaLabel,
  LocalizedContent,
  LocalizedText,
} from "../types/i18n";
import { defaultLocale } from "./locale";

/** Picks the value for the active locale out of an en/pt-BR pair. */
const localizedValue = (
  en: string,
  ptBR: string,
  locale: Locale,
): string => (locale === "pt-BR" ? ptBR : en);

/**
 * Resolves a one-off string pair — a value that is not part of a section copy
 * object, such as the short locale code inside the switcher — to the rendered
 * text plus the attributes the locale store rewrites.
 */
export function localizedPair(
  en: string,
  ptBR: string,
  locale: Locale = defaultLocale,
): LocalizedText {
  return {
    text: localizedValue(en, ptBR, locale),
    attrs: {
      "data-i18n-en": en,
      "data-i18n-pt-br": ptBR,
    },
  };
}

/**
 * Resolves one copy key to its rendered text plus the attributes the locale
 * store rewrites. Rendering happens in `locale`; the alternate locale waits in
 * `data-i18n-pt-br` / `data-i18n-en`.
 */
export function localizedText<T extends { [K in keyof T]: string }>(
  source: LocaleCopy<T>,
  key: keyof T & string,
  locale: Locale = defaultLocale,
): LocalizedText {
  return localizedPair(source.en[key], source["pt-BR"][key], locale);
}

/** Same contract for accessible names, which have no visible text. */
export function localizedAria(
  en: string,
  ptBR: string,
  locale: Locale = defaultLocale,
): LocalizedAriaLabel {
  return {
    label: localizedValue(en, ptBR, locale),
    attrs: {
      "data-i18n-aria-en": en,
      "data-i18n-aria-pt-br": ptBR,
    },
  };
}

/** Same contract for metadata `content` attributes such as descriptions. */
export function localizedContent(
  en: string,
  ptBR: string,
  locale: Locale = defaultLocale,
): LocalizedContent {
  return {
    content: localizedValue(en, ptBR, locale),
    attrs: {
      "data-i18n-content-en": en,
      "data-i18n-content-pt-br": ptBR,
    },
  };
}
