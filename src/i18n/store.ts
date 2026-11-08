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

export const LOCALE_CHANGE_EVENT = "localechange";

let activeLocale: Locale | null = null;
const listeners = new Set<LocaleListener>();

const hasBrowser = (): boolean =>
  typeof window !== "undefined" && typeof document !== "undefined";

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

export const getLocale = (): Locale => {
  if (activeLocale) return activeLocale;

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

export const setLocale = (next: Locale): Locale => {
  if (!isLocale(next)) return getLocale();
  if (activeLocale === next) return next;

  activeLocale = next;
  persistLocale(next);
  notify(next);

  return next;
};

export const toggleLocale = (): Locale =>
  setLocale(getLocale() === "en" ? "pt-BR" : "en");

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

export const localeStore: LocaleStore = {
  getLocale,
  setLocale,
  toggleLocale,
  subscribe: subscribeLocale,
};
