/**
 * Contact Me copy, sourced from the `contact-me` section of `page-spec.json`.
 *
 * The strings are not duplicated here: `copyFromSpec` reads the heading, the
 * support sentence, the four contact values, and the CTA from the spec for both
 * locales, so editing the spec is enough to change the section. The key list
 * makes the component contract explicit and fails the build if the spec stops
 * providing one of them.
 */

import type { ContactCopy } from "../../types/contact-me";
import { copyFromSpec } from "../page-spec";

const contactKeys = [
  "heading",
  "supportText",
  "email",
  "phone",
  "github",
  "linkedin",
  "cta",
] as const satisfies readonly (keyof ContactCopy)[];

export const contactCopy = copyFromSpec<ContactCopy>("contact-me", contactKeys);
