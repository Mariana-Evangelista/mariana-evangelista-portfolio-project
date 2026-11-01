/**
 * Header copy, sourced from the `header` section of the PageSpec.
 *
 * Both locales live side by side so `src/i18n/index.ts` can render the default
 * locale while carrying the other one in data attributes for the client-side
 * language switcher. Keeping the strings here means no copy is duplicated in
 * the template and the two locales can never drift apart.
 */

import type { HeaderCopy, HeaderNavItem } from "../types/header";
import type { LocaleCopy } from "../types/i18n";

export const headerCopy: LocaleCopy<HeaderCopy> = {
  en: {
    home: "Home",
    aboutMe: "About Me",
    services: "Services",
    projects: "Projects",
    contactMe: "Contact Me",
    languageLabel: "Language",
    cta: "Let's Talk!",
    languageToggleLabel: "Switch to Portuguese",
    primaryNavLabel: "Primary",
    openMenuLabel: "Open menu",
    closeMenuLabel: "Close menu",
  },
  "pt-BR": {
    home: "Home",
    aboutMe: "Sobre mim",
    services: "Serviços",
    projects: "Projetos",
    contactMe: "Contato",
    languageLabel: "Idioma",
    cta: "Saiba Mais!",
    languageToggleLabel: "Mudar para inglês",
    primaryNavLabel: "Principal",
    openMenuLabel: "Abrir menu",
    closeMenuLabel: "Fechar menu",
  },
};

/** Section anchors the nav points at, in display order. */
export const headerNav: readonly HeaderNavItem[] = [
  { key: "home", href: "#hero" },
  { key: "aboutMe", href: "#about-me" },
  { key: "services", href: "#services" },
  { key: "projects", href: "#projects" },
  { key: "contactMe", href: "#contact-me" },
];
