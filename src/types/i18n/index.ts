/**
 * Types for the bilingual copy system.
 *
 * Copy is authored for both locales and rendered in the request locale while
 * the other travels in data attributes. The shared locale store then rewrites
 * the rendered nodes in place, so no section duplicates its markup per
 * language.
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

/** Attributes the client switcher rewrites for a `content` attribute. */
export interface LocalizedContentAttrs {
  "data-i18n-content-en": string;
  "data-i18n-content-pt-br": string;
}

/** Visible copy resolved for the rendered locale plus its translated pair. */
export interface LocalizedText {
  /** Visible string for the default locale. */
  text: string;
  attrs: LocalizedTextAttrs;
}

/** Accessible name resolved for the rendered locale plus its translated pair. */
export interface LocalizedAriaLabel {
  /** Accessible name for the default locale. */
  label: string;
  attrs: LocalizedAriaAttrs;
}

/** `content` value resolved for the rendered locale plus its translated pair. */
export interface LocalizedContent {
  content: string;
  attrs: LocalizedContentAttrs;
}

/** Called by the shared locale store whenever the active locale changes. */
export type LocaleListener = (locale: Locale) => void;

export interface SubscribeLocaleOptions {
  /**
   * Run the listener immediately with the current locale. Defaults to `true`
   * so a section can render its initial state from the same code path it uses
   * for later changes.
   */
  immediate?: boolean;
}

/**
 * Public surface of the shared locale store. Sections receive this shape
 * rather than reaching into module state, which keeps the store swappable and
 * testable.
 */
export interface LocaleStore {
  /** Locale currently applied to the document. */
  getLocale(): Locale;
  /** Apply a locale, persist it, and notify subscribers. */
  setLocale(locale: Locale): Locale;
  /** Flip between the two supported locales. */
  toggleLocale(): Locale;
  /** Listen for locale changes; returns an unsubscribe function. */
  subscribe(listener: LocaleListener, options?: SubscribeLocaleOptions): () => void;
}

