import type { IconType } from "react-icons";
import {
  FaGithub,
  FaInstagram,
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
  instagram: FaInstagram,
};

export const contactChannelIcon = (id: ContactChannelId): IconType =>
  CHANNEL_ICONS[id];
