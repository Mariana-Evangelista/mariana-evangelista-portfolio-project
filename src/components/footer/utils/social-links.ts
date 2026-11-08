/**
 * Icon-only social links for the footer.
 *
 * The footer does not author a second contact registry: it reuses the channels
 * resolved for the Contact Me slice (`buildContactChannels`), so the email,
 * phone, GitHub, and LinkedIn destinations stay in one place. This module only
 * decides which glyph represents each channel in the footer and in which order
 * they print (the reference reads WhatsApp, LinkedIn, GitHub, email).
 *
 * Accessible names come from the same spec values the contact rows show, but
 * travel through the `aria-label` channel because these links have no visible
 * text.
 */

import type { IconType } from "react-icons";
import {
  FaGithub,
  FaLinkedin,
  FaRegEnvelope,
  FaWhatsapp,
} from "react-icons/fa6";

import type { ContactChannelId } from "../../../types/contact-me";
import type { FooterSocialLink } from "../../../types/footer";
import type { Locale } from "../../../types/i18n";
import { localizedAria } from "../../../i18n";
import { buildContactChannels } from "../../contact-me/utils/channels";

const SOCIAL_ICONS: Readonly<Record<ContactChannelId, IconType>> = {
  email: FaRegEnvelope,
  phone: FaWhatsapp,
  github: FaGithub,
  linkedin: FaLinkedin,
};

/** Reference order: messaging, then the two profiles, then email. */
const SOCIAL_ORDER: readonly ContactChannelId[] = [
  "phone",
  "email",
  "linkedin",
  "github",
];

/** Resolves the glyph for a channel; ids are a closed union, so no fallback. */
export const footerSocialIcon = (id: ContactChannelId): IconType =>
  SOCIAL_ICONS[id];

/** Resolves the footer social links from the contact-me channels. */
export const buildFooterSocialLinks = (locale: Locale): FooterSocialLink[] => {
  const channels = buildContactChannels(locale);

  return SOCIAL_ORDER.flatMap((id) => {
    const channel = channels.find((entry) => entry.id === id);

    if (!channel) return [];

    return [
      {
        id: channel.id,
        href: channel.href,
        external: channel.external,
        label: localizedAria(
          channel.label.attrs["data-i18n-en"],
          channel.label.attrs["data-i18n-pt-br"],
          locale,
        ),
      },
    ];
  });
};
