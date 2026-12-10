import type { ImageMetadata } from "astro";
import type { LocalizedText } from "../i18n";

export interface ContactCopy {

  heading: string;

  supportText: string;

  email: string;

  phone: string;

  whatsappMessage: string;

  github: string;

  linkedin: string;

  instagram: string;

  instagramHandle: string;
}

export type ContactChannelId =
  | "email"
  | "phone"
  | "github"
  | "linkedin"
  | "instagram";

export interface ContactChannel {

  id: ContactChannelId;

  href: string;

  label: LocalizedText;

  external: boolean;
}

export interface ContactChannelsProps {
  channels: readonly ContactChannel[];
}

export type ContactSketchName = "emphasis" | "phone";

export interface ContactSketchProps {

  src: ImageMetadata;

  name: ContactSketchName;

  alt: string;

  width: string;

  class?: string;
  loading?: "eager" | "lazy";

  sizes?: string;
}
