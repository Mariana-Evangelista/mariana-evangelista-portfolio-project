import type { LocalizedAriaLabel, LocalizedText } from "../i18n";
import type { SocialLink } from "../social";

export interface FooterCopy {

  name: string;

  role: string;

  home: string;

  aboutMe: string;

  services: string;

  projects: string;

  contactMe: string;

  cta: string;

  rights: string;

  primaryNavLabel: string;

  socialNavLabel: string;
}

export type FooterNavKey =
  | "home"
  | "aboutMe"
  | "services"
  | "projects"
  | "contactMe";

export interface FooterNavItem {
  key: FooterNavKey;
  href: string;
}

export type FooterLink = LocalizedText & {
  href: string;
};

export interface FooterLinksProps {
  links: readonly FooterLink[];

  label: LocalizedAriaLabel;

  class?: string;
}

export interface FooterBrandProps {
  socials: readonly SocialLink[];

  socialLabel: LocalizedAriaLabel;
}
