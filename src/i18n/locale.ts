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

/** The locale the switcher moves to, i.e. the one that is not the default. */
export const alternateLocale: Locale =
  defaultLocale === "en" ? "pt-BR" : "en";

/** Short code shown inside the language toggle. */
export const localeCodes: Record<Locale, string> = {
  en: "EN",
  "pt-BR": "PT",
};

/** Narrows an arbitrary string to a supported locale. */
export const isLocale = (value: string | null | undefined): value is Locale =>
  value === "en" || value === "pt-BR";

/** The locale a visitor lands on when nothing has been stored yet. */
export const resolveInitialLocale = (
  stored: string | null,
  documentLanguage: string | null,
): Locale => {
  if (isLocale(stored)) return stored;
  if (isLocale(documentLanguage)) return documentLanguage;
  return defaultLocale;
};
