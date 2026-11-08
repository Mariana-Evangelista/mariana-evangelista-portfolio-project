import type { ContactChannelId } from "../contact-me";
import type { LocalizedAriaLabel } from "../i18n";

export type SocialVariant = "footer" | "about";

export interface SocialLink {
  id: ContactChannelId;
  href: string;
  label: LocalizedAriaLabel;
  external: boolean;
}

export interface SocialLinksProps {
  links: readonly SocialLink[];
  label: LocalizedAriaLabel;
  variant?: SocialVariant;
  class?: string;
}
