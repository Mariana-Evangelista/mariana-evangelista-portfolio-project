import type { Locale } from "../types/i18n";
import { defaultLocale, otherLocale } from "./locale";

const PT_BR_PREFIX = "/pt-br";

export const localePath = (locale: Locale): string =>
  locale === defaultLocale ? "/" : `${PT_BR_PREFIX}/`;

export const alternateLocalePath = (locale: Locale): string =>
  localePath(otherLocale(locale));

export const localeFromPath = (pathname: string): Locale =>
  pathname === PT_BR_PREFIX || pathname.startsWith(`${PT_BR_PREFIX}/`)
    ? "pt-BR"
    : defaultLocale;

export const isLocalePath = (pathname: string): boolean =>
  pathname === `${PT_BR_PREFIX}/` || pathname.startsWith(`${PT_BR_PREFIX}/`);
