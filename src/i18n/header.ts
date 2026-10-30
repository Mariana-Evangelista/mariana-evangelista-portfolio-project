/**
 * Header copy, sourced from the `header` section of the PageSpec.
 *
 * Both locales live side by side so the markup can render the active locale
 * while carrying the other one in data attributes for the client-side
 * language switcher. Keeping the strings here means no copy is duplicated in
 * the template and the two locales can never drift apart.
 */

export const locales = ["en", "pt-BR"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

/** Nav entries rendered in the header and in the mobile overlay. */
export type HeaderNavKey =
  | "home"
  | "aboutMe"
  | "services"
  | "projects"
  | "contactMe";

export interface HeaderCopy {
  home: string;
  aboutMe: string;
  services: string;
  projects: string;
  contactMe: string;
  languageLabel: string;
  cta: string;
  /** Accessible names for controls that have no visible text label. */
  languageToggleLabel: string;
  primaryNavLabel: string;
  openMenuLabel: string;
  closeMenuLabel: string;
}

export const headerCopy: Record<Locale, HeaderCopy> = {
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
    cta: "Vamos conversar!",
    languageToggleLabel: "Mudar para inglês",
    primaryNavLabel: "Principal",
    openMenuLabel: "Abrir menu",
    closeMenuLabel: "Fechar menu",
  },
};

/** Section anchors the nav points at, in display order. */
export const headerNav: ReadonlyArray<{ key: HeaderNavKey; href: string }> = [
  { key: "home", href: "#hero" },
  { key: "aboutMe", href: "#about-me" },
  { key: "services", href: "#services" },
  { key: "projects", href: "#projects" },
  { key: "contactMe", href: "#contact-me" },
];
