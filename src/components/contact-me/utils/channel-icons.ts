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

export const contactChannelIcon = (id: ContactChannelId): IconType =>
  CHANNEL_ICONS[id];
