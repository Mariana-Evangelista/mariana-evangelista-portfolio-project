export type Locale = "en" | "pt-BR";

export type LocaleCopy<T> = Record<Locale, T>;

export type LocalizedAttrs = Record<string, string>;

export interface LocalizedText {
  text: string;
  attrs: LocalizedAttrs;
}

export interface LocalizedAriaLabel {
  label: string;
  attrs: LocalizedAttrs;
}

export interface LocalizedContent {
  content: string;
  attrs: LocalizedAttrs;
}
