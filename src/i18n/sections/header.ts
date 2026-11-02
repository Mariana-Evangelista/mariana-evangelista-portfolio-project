/**
 * Header copy, sourced from the `header` section of `page-spec.json`.
 *
 * Visible strings (nav labels, language label, CTA) are read from the spec by
 * `copyFromSpec`, so changing them there updates the header without touching
 * this file. Only the accessible names for chrome that the spec does not
 * describe — the switcher action and the menu button states — are authored
 * here.
 */

import type { HeaderCopy, HeaderNavItem } from "../../types/header";
import type { LocaleCopy } from "../../types/i18n";
import { alternateLocale, defaultLocale } from "../locale";
import { localizedText } from "../localized";
import { copyFromSpec } from "../page-spec";

const headerSpecKeys = [
  "home",
  "aboutMe",
  "services",
  "projects",
  "contactMe",
  "languageLabel",
  "cta",
] as const satisfies readonly (keyof HeaderCopy)[];

type HeaderSpecCopy = Pick<HeaderCopy, (typeof headerSpecKeys)[number]>;
type HeaderChromeCopy = Omit<HeaderCopy, keyof HeaderSpecCopy>;

const specCopy = copyFromSpec<HeaderSpecCopy>("header", headerSpecKeys);

/** Accessible names for controls that have no visible spec copy. */
const chromeCopy: LocaleCopy<HeaderChromeCopy> = {
  en: {
    languageToggleLabel: "Switch to Portuguese",
    primaryNavLabel: "Primary",
    openMenuLabel: "Open menu",
    closeMenuLabel: "Close menu",
  },
  "pt-BR": {
    languageToggleLabel: "Mudar para inglês",
    primaryNavLabel: "Principal",
    openMenuLabel: "Abrir menu",
    closeMenuLabel: "Fechar menu",
  },
};

export const headerCopy: LocaleCopy<HeaderCopy> = {
  en: { ...specCopy.en, ...chromeCopy.en },
  "pt-BR": { ...specCopy["pt-BR"], ...chromeCopy["pt-BR"] },
};

/** Section anchors the nav points at, in display order. */
export const headerNav: readonly HeaderNavItem[] = [
  { key: "home", href: "#hero" },
  { key: "aboutMe", href: "#about-me" },
  { key: "services", href: "#services" },
  { key: "projects", href: "#projects" },
  { key: "contactMe", href: "#contact-me" },
];

/** Header copy in the locale rendered by the server. */
export const headerText = headerCopy[defaultLocale];

/** Header copy in the locale the switcher moves to. */
export const headerTextAlt = headerCopy[alternateLocale];

/** Nav entries resolved to href + localized text, ready to render. */
export const headerLinks = headerNav.map((item) => ({
  href: item.href,
  ...localizedText(headerCopy, item.key),
}));
