/**
 * Maps a contact channel id to the react-icons glyph printed beside it.
 *
 * The channel data stays presentation-free: this table is the only place that
 * knows which glyph represents email, phone, GitHub, or LinkedIn. Keeping it
 * out of the component means the list renderer never branches on channel type
 * and a future channel only needs one entry here.
 */

import type { IconType } from "react-icons";
import {
  FaGithub,
  FaLinkedin,
  FaWhatsapp,
  FaRegEnvelope,
} from "react-icons/fa6";

import type { ContactChannelId } from "../../../types/contact-me";

const CHANNEL_ICONS: Readonly<Record<ContactChannelId, IconType>> = {
  phone: FaWhatsapp,
  email: FaRegEnvelope,
  github: FaGithub,
  linkedin: FaLinkedin,
};

/** Resolves the icon for a channel; ids are a closed union, so no fallback. */
export const contactChannelIcon = (id: ContactChannelId): IconType =>
  CHANNEL_ICONS[id];
