import type {
  Locale,
  LocaleCopy,
  LocalizedAriaLabel,
  LocalizedContent,
  LocalizedText,
} from "../types/i18n";
import { defaultLocale } from "./locale";

const localizedValue = (
  en: string,
  ptBR: string,
  locale: Locale,
): string => (locale === "pt-BR" ? ptBR : en);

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

export function localizedText<T extends { [K in keyof T]: string }>(
  source: LocaleCopy<T>,
  key: keyof T & string,
  locale: Locale = defaultLocale,
): LocalizedText {
  return localizedPair(source.en[key], source["pt-BR"][key], locale);
}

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
