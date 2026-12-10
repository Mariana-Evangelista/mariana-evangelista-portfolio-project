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
  { id: "phone", key: "phone", prefix: "tel:", external: false },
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

const toDialable = (value: string): string => value.replace(/[^\d+]/g, "");

const toHref = ({ prefix = "", key }: ChannelDefinition): string => {
  const value = contactCopy.en[key].trim();

  return `${prefix}${key === "phone" ? toDialable(value) : value}`;
};

export const buildContactChannels = (locale: Locale): ContactChannel[] =>
  CHANNELS.map((channel) => ({
    id: channel.id,
    href: toHref(channel),
    label: localizedText(
      contactCopy,
      channel.displayKey ?? channel.key,
      locale,
    ),
    external: channel.external,
  }));
