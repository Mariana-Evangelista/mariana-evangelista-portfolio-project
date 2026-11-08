import type { LocalizedAriaLabel, LocalizedText } from "../i18n";
import type { ContactChannelId } from "../contact-me";

export interface FooterCopy {

  name: string;

  role: string;

  home: string;

  aboutMe: string;

  services: string;

  projects: string;

  contactMe: string;

  cta: string;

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

export interface FooterSocialLink {

  id: ContactChannelId;

  href: string;

  label: LocalizedAriaLabel;

  external: boolean;
}

export type FooterLink = LocalizedText & {
  href: string;
};

export interface FooterLinksProps {
  links: readonly FooterLink[];

  label: LocalizedAriaLabel;

  class?: string;
}

export interface FooterSocialProps {
  links: readonly FooterSocialLink[];

  label: LocalizedAriaLabel;
}

export interface FooterBrandProps {
  socials: readonly FooterSocialLink[];

  socialLabel: LocalizedAriaLabel;
}
