export type Locale = "en" | "pt-BR";

export type LocaleCopy<T> = Record<Locale, T>;

export interface LocalizedTextAttrs {
  "data-i18n-en": string;
  "data-i18n-pt-br": string;
}

export interface LocalizedAriaAttrs {
  "data-i18n-aria-en": string;
  "data-i18n-aria-pt-br": string;
}

export interface LocalizedContentAttrs {
  "data-i18n-content-en": string;
  "data-i18n-content-pt-br": string;
}

export interface LocalizedText {

  text: string;
  attrs: LocalizedTextAttrs;
}

export interface LocalizedAriaLabel {

  label: string;
  attrs: LocalizedAriaAttrs;
}

export interface LocalizedContent {
  content: string;
  attrs: LocalizedContentAttrs;
}

export type LocaleListener = (locale: Locale) => void;

export interface SubscribeLocaleOptions {

  immediate?: boolean;
}

export interface LocaleStore {

  getLocale(): Locale;

  setLocale(locale: Locale): Locale;

  toggleLocale(): Locale;

  subscribe(listener: LocaleListener, options?: SubscribeLocaleOptions): () => void;
}
