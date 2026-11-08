/**
 * Shared locale store.
 *
 * One framework-agnostic singleton owns the active locale for the whole page.
 * It resolves the initial locale from the server-rendered document (falling
 * back to the persisted cookie), persists changes, and notifies subscribers.
 * Sections never implement their own switcher: they read copy from
 * `page-spec.json` through `./sections` and a single behavior module binds the
 * DOM to this store.
 */

import type {
  Locale,
  LocaleListener,
  LocaleStore,
  SubscribeLocaleOptions,
} from "../types/i18n";
import {
  isLocale,
  LOCALE_COOKIE_MAX_AGE,
  LOCALE_COOKIE_NAME,
  resolveInitialLocale,
} from "./locale";

/**
 * The choice lives in the `LOCALE_COOKIE_NAME` cookie — rather than
 * `localStorage` — so the server can resolve the language before rendering the
 * next page.
 */

/** DOM event mirrored from the store for non-TS consumers. */
export const LOCALE_CHANGE_EVENT = "localechange";

/** Module-level state; `null` until the first read or write. */
let activeLocale: Locale | null = null;
const listeners = new Set<LocaleListener>();

const hasBrowser = (): boolean =>
  typeof window !== "undefined" && typeof document !== "undefined";

/** Persisted choice, if the cookie is available and holds a supported locale. */
export const readStoredLocale = (): Locale | null => {
  if (!hasBrowser()) return null;

  const cookies = document.cookie ? document.cookie.split(";") : [];

  for (const part of cookies) {
    const separator = part.indexOf("=");
    if (separator === -1) continue;

    const key = part.slice(0, separator).trim();
    if (key !== LOCALE_COOKIE_NAME) continue;

    const value = part.slice(separator + 1).trim();

    try {
      const decoded = decodeURIComponent(value);
      return isLocale(decoded) ? decoded : null;
    } catch {
      return null;
    }
  }

  return null;
};

const persistLocale = (locale: Locale): void => {
  if (!hasBrowser()) return;

  const secure = window.location.protocol === "https:" ? "; Secure" : "";

  document.cookie = `${LOCALE_COOKIE_NAME}=${encodeURIComponent(locale)}; Path=/; Max-Age=${LOCALE_COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
};

/**
 * Locale currently applied to the document.
 *
 * Reading `<html lang>` keeps the store in sync with the server output and
 * means no copy has to ship to the browser.
 */
export const getLocale = (): Locale => {
  if (activeLocale) return activeLocale;

  // `<html lang>` was written by the server, so it is the value the first
  // paint already shows. The cookie is only a fallback if that attribute is
  // missing or invalid.
  activeLocale = resolveInitialLocale(
    readStoredLocale(),
    hasBrowser() ? document.documentElement.lang : null,
  );

  return activeLocale;
};

const notify = (locale: Locale): void => {
  listeners.forEach((listener) => listener(locale));

  if (hasBrowser() && typeof CustomEvent === "function") {
    document.dispatchEvent(
      new CustomEvent<{ locale: Locale }>(LOCALE_CHANGE_EVENT, {
        detail: { locale },
      }),
    );
  }
};

/**
 * Applies a locale, persists it, and notifies every subscriber. Unknown values
 * are ignored so a malformed storage entry can never break the page.
 */
export const setLocale = (next: Locale): Locale => {
  if (!isLocale(next)) return getLocale();
  if (activeLocale === next) return next;

  activeLocale = next;
  persistLocale(next);
  notify(next);

  return next;
};

/** Flips between the two supported locales. */
export const toggleLocale = (): Locale =>
  setLocale(getLocale() === "en" ? "pt-BR" : "en");

/**
 * Registers a listener and, by default, runs it once with the current locale so
 * initial rendering and later changes share one code path.
 */
export const subscribeLocale = (
  listener: LocaleListener,
  { immediate = true }: SubscribeLocaleOptions = {},
): (() => void) => {
  listeners.add(listener);
  if (immediate) listener(getLocale());

  return () => {
    listeners.delete(listener);
  };
};

/** Public store surface consumed by UI modules. */
export const localeStore: LocaleStore = {
  getLocale,
  setLocale,
  toggleLocale,
  subscribe: subscribeLocale,
};
