/**
 * Types for the bilingual copy system.
 *
 * Copy is authored for both locales and rendered in the default one while the
 * other travels in data attributes, so the client switcher can swap it without
 * a reload.
 */

/** Locales the landing page ships in. */
export type Locale = "en" | "pt-BR";

/** Copy for both locales, keyed by locale. */
export type LocaleCopy<T> = Record<Locale, T>;

/** Attributes the client switcher rewrites for a visible string. */
export interface LocalizedTextAttrs {
  "data-i18n-en": string;
  "data-i18n-pt-br": string;
}

/** Attributes the client switcher rewrites for an accessible name. */
export interface LocalizedAriaAttrs {
  "data-i18n-aria-en": string;
  "data-i18n-aria-pt-br": string;
}

export interface LocalizedText {
  /** Visible string for the default locale. */
  text: string;
  attrs: LocalizedTextAttrs;
}

export interface LocalizedAriaLabel {
  /** Accessible name for the default locale. */
  label: string;
  attrs: LocalizedAriaAttrs;
}
