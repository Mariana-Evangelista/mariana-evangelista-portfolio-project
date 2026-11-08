/**
 * Binds the shared locale store to the document.
 *
 * Sections render their copy once, in the default locale, and attach the
 * alternate locale through data attributes (`localizedText` / `localizedAria`).
 * This module is the single place that walks those attributes and rewrites the
 * live DOM, so adding a section never adds another language switcher or a
 * second copy of the markup.
 */

import type { Locale } from "../types/i18n";

/** Suffix used in the data attributes for each locale. */
const attributeSuffix = (locale: Locale): "en" | "pt-br" =>
  locale === "pt-BR" ? "pt-br" : "en";

const hasDocument = (): boolean => typeof document !== "undefined";

/** Reads `<prefix>-<locale>` from an element. */
const localizedAttribute = (
  element: Element,
  prefix: string,
  locale: Locale,
): string | null =>
  element.getAttribute(`${prefix}-${attributeSuffix(locale)}`);

/** Attribute-backed copy targets, kept in one table so new ones are explicit. */
const ATTRIBUTE_BINDINGS = [
  {
    selector: "[data-i18n-aria-en]",
    prefix: "data-i18n-aria",
    attribute: "aria-label",
  },
  {
    selector: "[data-i18n-alt-en]",
    prefix: "data-i18n-alt",
    attribute: "alt",
  },
  {
    selector: "[data-i18n-title-en]",
    prefix: "data-i18n-title",
    attribute: "title",
  },
  {
    selector: "[data-i18n-placeholder-en]",
    prefix: "data-i18n-placeholder",
    attribute: "placeholder",
  },
  {
    selector: "[data-i18n-content-en]",
    prefix: "data-i18n-content",
    attribute: "content",
  },
] as const;

/**
 * Applies `locale` to every localized node on the page and mirrors it on the
 * document element (`lang` plus `data-locale` for styling hooks).
 */
export const applyDocumentLocale = (locale: Locale): void => {
  if (!hasDocument()) return;

  const root = document.documentElement;
  root.lang = locale;
  root.dataset.locale = locale;

  document.querySelectorAll<HTMLElement>("[data-i18n-en]").forEach((element) => {
    const value = localizedAttribute(element, "data-i18n", locale);
    if (value !== null) element.textContent = value;
  });

  ATTRIBUTE_BINDINGS.forEach(({ selector, prefix, attribute }) => {
    document.querySelectorAll<HTMLElement>(selector).forEach((element) => {
      const value = localizedAttribute(element, prefix, locale);
      if (value !== null) element.setAttribute(attribute, value);
    });
  });
};
