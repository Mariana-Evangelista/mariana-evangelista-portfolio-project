import type {
  ContactChannel,
  ContactChannelId,
  ContactCopy,
} from "../../../types/contact-me";
import type { Locale } from "../../../types/i18n";
import { contactCopy, localizedText } from "../../../i18n";

interface ChannelDefinition {
  id: ContactChannelId;

  key: keyof ContactCopy;

  external: boolean;

  prefix?: string;

  displayKey?: keyof ContactCopy;
}

const CHANNELS: readonly ChannelDefinition[] = [
  { id: "phone", key: "phone", external: true },
  { id: "email", key: "email", prefix: "mailto:", external: false },
  { id: "linkedin", key: "linkedin", external: true },
  { id: "github", key: "github", external: true },
  {
    id: "instagram",
    key: "instagram",
    displayKey: "instagramHandle",
    external: true,
  },
];

const toWhatsAppHref = (locale: Locale): string => {
  const phone = contactCopy[locale].phone.replace(/\D/g, "");
  const message = contactCopy[locale].whatsappMessage.trim();

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
};

const toHref = (channel: ChannelDefinition, locale: Locale): string => {
  if (channel.id === "phone") return toWhatsAppHref(locale);

  const value = contactCopy[locale][channel.key].trim();

  return `${channel.prefix ?? ""}${value}`;
};

export const buildContactChannels = (locale: Locale): ContactChannel[] =>
  CHANNELS.map((channel) => ({
    id: channel.id,
    href: toHref(channel, locale),
    label: localizedText(
      contactCopy,
      channel.displayKey ?? channel.key,
      locale,
    ),
    external: channel.external,
  }));
