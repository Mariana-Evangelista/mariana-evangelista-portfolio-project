/**
 * Footer copy, sourced from the `footer` section of `page-spec.json`.
 *
 * The visible strings (name, role, the five nav labels, and the CTA) are read
 * through `copyFromSpec`, so editing the spec is enough to change the footer.
 * Only the accessible names for the two landmarks — chrome the spec does not
 * describe — are authored here, following the same contract as the header.
 */

import type { FooterCopy, FooterNavItem } from "../../types/footer";
import type { LocaleCopy } from "../../types/i18n";
import { alternateLocale, defaultLocale } from "../locale";
import { localizedText } from "../localized";
import { copyFromSpec } from "../page-spec";

const footerSpecKeys = [
  "name",
  "role",
  "home",
  "aboutMe",
  "services",
  "projects",
  "contactMe",
  "cta",
] as const satisfies readonly (keyof FooterCopy)[];

type FooterSpecCopy = Pick<FooterCopy, (typeof footerSpecKeys)[number]>;
type FooterChromeCopy = Omit<FooterCopy, keyof FooterSpecCopy>;

const specCopy = copyFromSpec<FooterSpecCopy>("footer", footerSpecKeys);

/** Accessible names for landmarks that have no visible spec copy. */
const chromeCopy: LocaleCopy<FooterChromeCopy> = {
  en: {
    primaryNavLabel: "Footer",
    socialNavLabel: "Social links",
  },
  "pt-BR": {
    primaryNavLabel: "Rodapé",
    socialNavLabel: "Links sociais",
  },
};

export const footerCopy: LocaleCopy<FooterCopy> = {
  en: { ...specCopy.en, ...chromeCopy.en },
  "pt-BR": { ...specCopy["pt-BR"], ...chromeCopy["pt-BR"] },
};

/** Section anchors the footer nav points at, in header order. */
export const footerNav: readonly FooterNavItem[] = [
  { key: "home", href: "#hero" },
  { key: "aboutMe", href: "#about-me" },
  { key: "services", href: "#services" },
  { key: "projects", href: "#projects" },
  { key: "contactMe", href: "#contact-me" },
];

/** Footer copy in the locale rendered by the server. */
export const footerText = footerCopy[defaultLocale];

/** Footer copy in the locale the switcher moves to. */
export const footerTextAlt = footerCopy[alternateLocale];

/** Nav entries resolved to href + localized text, ready to render. */
export const footerLinks = footerNav.map((item) => ({
  href: item.href,
  ...localizedText(footerCopy, item.key),
}));
