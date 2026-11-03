/**
 * Hero copy, sourced from the `hero` section of `page-spec.json`.
 *
 * The strings are not duplicated here: `copyFromSpec` reads them from the spec
 * for both locales, so editing the spec is enough to change the hero. The key
 * list makes the component contract explicit and fails the build if the spec
 * stops providing one of them.
 */

import type { HeroCopy } from "../../types/hero";
import { copyFromSpec } from "../page-spec";

const heroKeys = [
  "name",
  "role",
  "subtitle",
  "supportText",
  "cta",
  "seeMyWork",
] as const satisfies readonly (keyof HeroCopy)[];

export const heroCopy = copyFromSpec<HeroCopy>("hero", heroKeys);
