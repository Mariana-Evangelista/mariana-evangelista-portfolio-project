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

const SOCIAL_ORDER: readonly ContactChannelId[] = [
  "phone",
  "email",
  "linkedin",
  "github",
];

export const footerSocialIcon = (id: ContactChannelId): IconType =>
  SOCIAL_ICONS[id];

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
