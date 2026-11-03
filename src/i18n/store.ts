/**
 * Shared locale store.
 *
 * One framework-agnostic singleton owns the active locale for the whole page.
 * It resolves the initial locale from storage (falling back to the language the
 * server rendered), persists changes, and notifies subscribers. Sections never
 * implement their own switcher: they read copy from `page-spec.json` through
 * `./sections` and a single behavior module binds the DOM to this store.
 */

import type {
  Locale,
  LocaleListener,
  LocaleStore,
  SubscribeLocaleOptions,
} from "../types/i18n";
import { isLocale, resolveInitialLocale } from "./locale";

/** Key used to remember the visitor's choice between visits. */
export const LOCALE_STORAGE_KEY = "mariana-locale";

/** DOM event mirrored from the store for non-TS consumers. */
export const LOCALE_CHANGE_EVENT = "localechange";

/** Module-level state; `null` until the first read or write. */
let activeLocale: Locale | null = null;
const listeners = new Set<LocaleListener>();

const hasBrowser = (): boolean =>
  typeof window !== "undefined" && typeof document !== "undefined";

/** Persisted choice, if storage is available and holds a supported locale. */
export const readStoredLocale = (): Locale | null => {
  if (!hasBrowser()) return null;

  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return isLocale(stored) ? stored : null;
  } catch {
    // Private browsing or a blocked storage partition.
    return null;
  }
};

const persistLocale = (locale: Locale): void => {
  if (!hasBrowser()) return;

  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // The toggle still works without persistence.
  }
};

/**
 * Locale currently applied to the document.
 *
 * Reading `<html lang>` keeps the store in sync with the server output and
 * means no copy has to ship to the browser.
 */
export const getLocale = (): Locale => {
  if (activeLocale) return activeLocale;

  // Cache the resolved locale so reads, subscribers, and `setLocale` all agree
  // on the same value instead of re-deriving it on every call.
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
