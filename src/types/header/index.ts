/**
 * Types for the `header` section copy and for the client behaviour that wires
 * itself to the rendered header.
 */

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

/** One nav entry: the copy key plus the anchor it points at. */
export interface HeaderNavItem {
  key: HeaderNavKey;
  href: string;
}

/** Elements the header behaviour queries once and then wires listeners to. */
export interface HeaderElements {
  root: HTMLElement;
  languageToggle: HTMLButtonElement | null;
  languageCode: HTMLElement | null;
  menuButton: HTMLButtonElement | null;
  menu: HTMLElement | null;
}
