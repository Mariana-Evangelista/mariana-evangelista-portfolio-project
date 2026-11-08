/**
 * Request-time locale resolution.
 *
 * The server decides the language before any markup is rendered, so the page
 * never paints in the default language and then swaps to the visitor's one.
 * Precedence:
 *
 * 1. The locale the visitor chose earlier (persisted cookie).
 * 2. The first supported language in `Accept-Language`.
 * 3. The project default locale.
 *
 * `Accept-Language` is parsed with its quality values and matched by primary
 * subtag, so `en-US` resolves to `en` and `pt-PT` resolves to `pt-BR` (the
 * Portuguese variant the page ships).
 */

import type { Locale } from "../types/i18n";
import { defaultLocale, isLocale, LOCALE_COOKIE_NAME } from "./locale";

export { LOCALE_COOKIE_MAX_AGE, LOCALE_COOKIE_NAME } from "./locale";

/** Reads one cookie from the raw `Cookie` header. */
const readCookie = (header: string | null, name: string): string | null => {
  if (!header) return null;

  for (const part of header.split(";")) {
    const separator = part.indexOf("=");
    if (separator === -1) continue;

    const key = part.slice(0, separator).trim();
    if (key !== name) continue;

    const value = part.slice(separator + 1).trim();

    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  }

  return null;
};

/** Maps a BCP 47 tag to a supported locale, or `null` when it is unrelated. */
export const localeFromLanguageTag = (tag: string): Locale | null => {
  const normalized = tag.trim().toLowerCase();
  if (!normalized) return null;

  // Match the primary subtag so regional variants use the closest shipped
  // language (`en-GB` -> `en`, `pt-PT` -> `pt-BR`).
  if (normalized === "pt" || normalized.startsWith("pt-")) return "pt-BR";
  if (normalized === "en" || normalized.startsWith("en-")) return "en";

  return null;
};

interface AcceptLanguageEntry {
  tag: string;
  quality: number;
  order: number;
}

/** Parses `Accept-Language` into entries ordered by preference. */
const parseAcceptLanguage = (header: string): AcceptLanguageEntry[] =>
  header
    .split(",")
    .map((part, order) => {
      const [tag = "", ...parameters] = part.trim().split(";");
      const qualityParameter = parameters.find((parameter) =>
        parameter.trim().toLowerCase().startsWith("q="),
      );
      const parsedQuality = qualityParameter
        ? Number.parseFloat(qualityParameter.split("=")[1] ?? "")
        : 1;

      return {
        tag,
        quality: Number.isFinite(parsedQuality) ? parsedQuality : 0,
        order,
      };
    })
    .filter((entry) => entry.tag.length > 0 && entry.quality > 0)
    .sort(
      (left, right) => right.quality - left.quality || left.order - right.order,
    );

/** First supported locale advertised by the browser. */
export const localeFromAcceptLanguage = (
  header: string | null,
): Locale | null => {
  if (!header) return null;

  for (const entry of parseAcceptLanguage(header)) {
    const locale = localeFromLanguageTag(entry.tag);
    if (locale) return locale;
  }

  return null;
};

/** Locale the server should render for this request. */
export const resolveRequestLocale = (request: Request): Locale => {
  const stored = readCookie(
    request.headers.get("cookie"),
    LOCALE_COOKIE_NAME,
  );

  if (isLocale(stored)) return stored;

  return (
    localeFromAcceptLanguage(request.headers.get("accept-language")) ??
    defaultLocale
  );
};
