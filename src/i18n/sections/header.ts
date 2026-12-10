import type { HeaderCopy, HeaderNavItem } from "../../types/header";
import type { Locale, LocaleCopy } from "../../types/i18n";
import { localizedText } from "../localized";
import { copyFromSection } from "../copy";

const headerSpecKeys = [
  "home",
  "aboutMe",
  "services",
  "projects",
  "contactMe",
  "languageLabel",
  "cta",
  "skipLink",
] as const satisfies readonly (keyof HeaderCopy)[];

type HeaderSpecCopy = Pick<HeaderCopy, (typeof headerSpecKeys)[number]>;
type HeaderChromeCopy = Omit<HeaderCopy, keyof HeaderSpecCopy>;

const specCopy = copyFromSection<HeaderSpecCopy>("header", headerSpecKeys);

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

export const headerNav: readonly HeaderNavItem[] = [
  { key: "home", href: "#hero" },
  { key: "aboutMe", href: "#about-me" },
  { key: "services", href: "#services" },
  { key: "projects", href: "#projects" },
  { key: "contactMe", href: "#contact-me" },
];

export const headerLinks = (locale: Locale) =>
  headerNav.map((item) => ({
    href: item.href,
    ...localizedText(headerCopy, item.key, locale),
  }));
