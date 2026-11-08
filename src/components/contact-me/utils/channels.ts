/**
 * Builds the contact channel list from the spec-backed copy.
 *
 * The spec stores the email, phone, and two profile URLs as plain values. This
 * module turns each one into the destination the browser needs (`mailto:`,
 * `tel:`, or the URL itself) while keeping the visible label on the localized
 * copy contract. Channel order follows the reference: email, phone, GitHub,
 * LinkedIn.
 *
 * Nothing here authors a user-facing string: `key` only points at the copy the
 * spec already provides.
 */

import type {
  ContactChannel,
  ContactChannelId,
  ContactCopy,
} from "../../../types/contact-me";
import type { Locale } from "../../../types/i18n";
import { contactCopy, localizedText } from "../../../i18n";

interface ChannelDefinition {
  id: ContactChannelId;
  /** Copy key holding the visible value and, for links, the destination. */
  key: keyof ContactCopy;
  /** Whether the destination leaves the page. */
  external: boolean;
  /** Prefix applied to the copy value to form the href. */
  prefix?: string;
}

const CHANNELS: readonly ChannelDefinition[] = [
  { id: "phone", key: "phone", prefix: "tel:", external: false },
  { id: "email", key: "email", prefix: "mailto:", external: false },  
  { id: "linkedin", key: "linkedin", external: true },
  { id: "github", key: "github", external: true },
  
];

/**
 * Removes the formatting characters a `tel:` URI cannot carry.
 *
 * The visible label keeps the readable `+55 (16) 98833-0890` shape; the href
 * uses only the dialable digits and the leading `+`.
 */
const toDialable = (value: string): string => value.replace(/[^\d+]/g, "");

const toHref = ({ prefix = "", key }: ChannelDefinition): string => {
  const value = contactCopy.en[key].trim();

  return `${prefix}${key === "phone" ? toDialable(value) : value}`;
};

/** Resolves the four channels for the request locale. */
export const buildContactChannels = (locale: Locale): ContactChannel[] =>
  CHANNELS.map((channel) => ({
    id: channel.id,
    href: toHref(channel),
    label: localizedText(contactCopy, channel.key, locale),
    external: channel.external,
  }));
