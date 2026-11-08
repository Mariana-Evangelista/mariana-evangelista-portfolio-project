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
  skipLink: string;

  languageToggleLabel: string;
  primaryNavLabel: string;
  openMenuLabel: string;
  closeMenuLabel: string;
}

export interface HeaderNavItem {
  key: HeaderNavKey;
  href: string;
}

export interface HeaderElements {
  root: HTMLElement;
  languageToggle: HTMLAnchorElement | null;
  menuButton: HTMLButtonElement | null;
  menu: HTMLElement | null;

  background: HTMLElement[];
}
