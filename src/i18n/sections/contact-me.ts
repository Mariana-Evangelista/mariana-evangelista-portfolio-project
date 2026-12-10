import type { ContactCopy } from "../../types/contact-me";
import { copyFromSection } from "../copy";

const contactKeys = [
  "heading",
  "supportText",
  "email",
  "phone",
  "whatsappMessage",
  "github",
  "linkedin",
  "instagram",
  "instagramHandle",
] as const satisfies readonly (keyof ContactCopy)[];

export const contactCopy = copyFromSection<ContactCopy>(
  "contact-me",
  contactKeys,
);
