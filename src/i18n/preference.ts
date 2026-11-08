import type { Locale } from "../types/i18n";
import { LOCALE_COOKIE_MAX_AGE, LOCALE_COOKIE_NAME } from "./locale";

export const persistLocale = (locale: Locale): void => {
  if (typeof document === "undefined") return;

  const secure = window.location.protocol === "https:" ? "; Secure" : "";

  document.cookie = `${LOCALE_COOKIE_NAME}=${encodeURIComponent(locale)}; Path=/; Max-Age=${LOCALE_COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
};
