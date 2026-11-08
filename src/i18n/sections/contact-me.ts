import type { ContactCopy } from "../../types/contact-me";
import { copyFromSpec } from "../page-spec";

const contactKeys = [
  "heading",
  "supportText",
  "email",
  "phone",
  "github",
  "linkedin",
] as const satisfies readonly (keyof ContactCopy)[];

export const contactCopy = copyFromSpec<ContactCopy>("contact-me", contactKeys);
