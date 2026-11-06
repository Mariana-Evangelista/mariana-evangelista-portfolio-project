/**
 * Types for the `footer` section.
 *
 * The footer mirrors the header navigation and closes the page on the torn
 * paper sheet. Its copy contract keeps every visible string traceable to
 * `page-spec.json`; only accessible names for chrome the spec does not
 * describe (the two landmarks) are authored in the section copy module.
 */

import type { LocalizedAriaLabel, LocalizedText } from "../i18n";
import type { ContactChannelId } from "../contact-me";

/** Copy contract for the `footer` section, as authored in the spec. */
export interface FooterCopy {
  /** Full name printed beside the logo. */
  name: string;
  /** Professional role printed below the name. */
  role: string;
  /** Navigation label mirroring the header. */
  home: string;
  /** Navigation label mirroring the header. */
  aboutMe: string;
  /** Navigation label mirroring the header. */
  services: string;
  /** Navigation label mirroring the header. */
  projects: string;
  /** Navigation label mirroring the header. */
  contactMe: string;
  /** Primary action label. */
  cta: string;
  /** Accessible name for the footer navigation landmark. */
  primaryNavLabel: string;
  /** Accessible name for the social links landmark. */
  socialNavLabel: string;
}

/** Navigation entries rendered in the footer, mirroring the header. */
export type FooterNavKey =
  | "home"
  | "aboutMe"
  | "services"
  | "projects"
  | "contactMe";

/** One footer nav entry: the copy key plus the anchor it points at. */
export interface FooterNavItem {
  key: FooterNavKey;
  href: string;
}

/** A contact destination rendered as an icon-only social link. */
export interface FooterSocialLink {
  /** Contact channel the link reuses, so no second copy source exists. */
  id: ContactChannelId;
  /** Destination (`mailto:`, `tel:`, or an absolute profile URL). */
  href: string;
  /** Localized accessible name, taken from the contact-me copy. */
  label: LocalizedAriaLabel;
  /** Whether the link leaves the page and needs a new-tab contract. */
  external: boolean;
}

/** A footer nav entry resolved for rendering. */
export type FooterLink = LocalizedText & {
  href: string;
};

/** Props for the footer navigation grid. */
export interface FooterLinksProps {
  links: readonly FooterLink[];
  /** Localized accessible name for the nav landmark. */
  label: LocalizedAriaLabel;
  /** Layout classes supplied by the footer composition. */
  class?: string;
}

/** Props for the social link row. */
export interface FooterSocialProps {
  links: readonly FooterSocialLink[];
  /** Localized accessible name for the social nav landmark. */
  label: LocalizedAriaLabel;
}

/** Props for the brand block: logo, name, role, and the social row. */
export interface FooterBrandProps {
  socials: readonly FooterSocialLink[];
  /** Localized accessible name for the social nav landmark. */
  socialLabel: LocalizedAriaLabel;
}
