import type { FooterCopy, FooterNavItem } from "../../types/footer";
import type { Locale, LocaleCopy } from "../../types/i18n";
import { localizedText } from "../localized";
import { copyFromSection } from "../copy";

const footerSpecKeys = [
  "name",
  "role",
  "home",
  "aboutMe",
  "services",
  "projects",
  "contactMe",
  "cta",
  "rights",
] as const satisfies readonly (keyof FooterCopy)[];

type FooterSpecCopy = Pick<FooterCopy, (typeof footerSpecKeys)[number]>;
type FooterChromeCopy = Omit<FooterCopy, keyof FooterSpecCopy>;

const specCopy = copyFromSection<FooterSpecCopy>("footer", footerSpecKeys);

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

export const footerNav: readonly FooterNavItem[] = [
  { key: "home", href: "#hero" },
  { key: "aboutMe", href: "#about-me" },
  { key: "services", href: "#services" },
  { key: "projects", href: "#projects" },
  { key: "contactMe", href: "#contact-me" },
];

export const footerLinks = (locale: Locale) =>
  footerNav.map((item) => ({
    href: item.href,
    ...localizedText(footerCopy, item.key, locale),
  }));
