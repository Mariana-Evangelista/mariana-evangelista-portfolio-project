import type { Locale } from "../types/i18n";

export const locales = ["en", "pt-BR"] as const satisfies readonly Locale[];

export const defaultLocale: Locale = "en";

export const LOCALE_COOKIE_NAME = "mariana-locale";

export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export const otherLocale = (locale: Locale): Locale =>
  locale === "en" ? "pt-BR" : "en";

export const alternateLocale: Locale = otherLocale(defaultLocale);

export const localeCodes: Record<Locale, string> = {
  en: "EN",
  "pt-BR": "PT",
};

export const isLocale = (value: string | null | undefined): value is Locale =>
  value === "en" || value === "pt-BR";

export const resolveInitialLocale = (
  stored: string | null,
  documentLanguage: string | null,
): Locale => {
  if (isLocale(documentLanguage)) return documentLanguage;
  if (isLocale(stored)) return stored;
  return defaultLocale;
};
