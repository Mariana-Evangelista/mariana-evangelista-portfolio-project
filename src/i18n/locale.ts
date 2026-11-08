/**
 * Locale configuration shared by the server-rendered copy and the client-side
 * language store.
 *
 * Keeping the locale list, the default, and the short display codes here means
 * the markup, the store, and the toggle can never disagree about which
 * languages the landing page ships in.
 */

import type { Locale } from "../types/i18n";

/** Locales the landing page ships in, in switcher order. */
export const locales = ["en", "pt-BR"] as const satisfies readonly Locale[];

/** Locale the page is rendered in on the server. */
export const defaultLocale: Locale = "en";

/** Cookie that remembers the visitor's explicit language choice. */
export const LOCALE_COOKIE_NAME = "mariana-locale";

/** Maximum age of the preference cookie: one year, in seconds. */
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** The other supported locale, used for alternates and the switcher action. */
export const otherLocale = (locale: Locale): Locale =>
  locale === "en" ? "pt-BR" : "en";

/** The locale the switcher moves to from the default one. */
export const alternateLocale: Locale = otherLocale(defaultLocale);

/** Short code shown inside the language toggle. */
export const localeCodes: Record<Locale, string> = {
  en: "EN",
  "pt-BR": "PT",
};

/** Narrows an arbitrary string to a supported locale. */
export const isLocale = (value: string | null | undefined): value is Locale =>
  value === "en" || value === "pt-BR";

/**
 * The locale already applied to the document.
 *
 * The server resolved the request locale (cookie, then `Accept-Language`, then
 * the default) before rendering, so `<html lang>` is authoritative. The stored
 * value is only a fallback for a document that somehow lacks a valid language.
 */
export const resolveInitialLocale = (
  stored: string | null,
  documentLanguage: string | null,
): Locale => {
  if (isLocale(documentLanguage)) return documentLanguage;
  if (isLocale(stored)) return stored;
  return defaultLocale;
};
