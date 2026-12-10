import type { IconType } from "react-icons";
import {
  FaGithub,
  FaInstagram,
  FaLinkedin,
  FaRegEnvelope,
  FaWhatsapp,
} from "react-icons/fa6";

import type { ContactChannelId } from "../../../types/contact-me";
import type { Locale } from "../../../types/i18n";
import type { SocialLink } from "../../../types/social";
import { buildContactChannels } from "../../contact-me/utils/channels";

const SOCIAL_ICONS: Readonly<Record<ContactChannelId, IconType>> = {
  email: FaRegEnvelope,
  phone: FaWhatsapp,
  github: FaGithub,
  linkedin: FaLinkedin,
  instagram: FaInstagram,
};

const SOCIAL_LABELS: Readonly<Record<ContactChannelId, string>> = {
  email: "Email",
  phone: "WhatsApp",
  github: "GitHub",
  linkedin: "LinkedIn",
  instagram: "Instagram",
};

export const socialIcon = (id: ContactChannelId): IconType => SOCIAL_ICONS[id];

export const buildSocialLinks = (
  locale: Locale,
  ids: readonly ContactChannelId[],
): SocialLink[] => {
  const channels = buildContactChannels(locale);

  return ids.flatMap((id) => {
    const channel = channels.find((entry) => entry.id === id);

    if (!channel) return [];

    return [
      {
        id: channel.id,
        href: channel.href,
        external: channel.external,
        label: { label: SOCIAL_LABELS[channel.id], attrs: {} },
      },
    ];
  });
};
