/**
 * Services copy, sourced from the `services` section of `page-spec.json`.
 *
 * The strings are not duplicated here: `copyFromSpec` reads the heading and
 * the four title/description pairs from the spec for both locales, while
 * `listFromSpec` reads the numbered markers. Editing the spec is enough to
 * change the section. The key list makes the component contract explicit and
 * fails the build if the spec stops providing one of them.
 */

import type { ServicesCopy } from "../../types/services";
import { copyFromSpec, listFromSpec } from "../page-spec";

const servicesKeys = [
  "heading",
  "item1Title",
  "item1Description",
  "item2Title",
  "item2Description",
  "item3Title",
  "item3Description",
  "item4Title",
  "item4Description",
] as const satisfies readonly (keyof ServicesCopy)[];

export const servicesCopy = copyFromSpec<ServicesCopy>("services", servicesKeys);
export const servicesNumbers = listFromSpec("services", "numbers");
