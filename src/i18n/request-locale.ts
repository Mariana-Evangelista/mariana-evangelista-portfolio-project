import type { Locale } from "../types/i18n";
import { defaultLocale, isLocale, LOCALE_COOKIE_NAME } from "./locale";

export { LOCALE_COOKIE_MAX_AGE, LOCALE_COOKIE_NAME } from "./locale";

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

export const localeFromLanguageTag = (tag: string): Locale | null => {
  const normalized = tag.trim().toLowerCase();
  if (!normalized) return null;

  if (normalized === "pt" || normalized.startsWith("pt-")) return "pt-BR";
  if (normalized === "en" || normalized.startsWith("en-")) return "en";

  return null;
};

interface AcceptLanguageEntry {
  tag: string;
  quality: number;
  order: number;
}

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
