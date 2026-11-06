/**
 * About Me copy, sourced from the `about-me` section of `page-spec.json`.
 *
 * The strings are not duplicated here: `copyFromSpec` reads them from the spec
 * for both locales, so editing the spec is enough to change the section. The
 * key list makes the component contract explicit and fails the build if the
 * spec stops providing one of them.
 */

import type { AboutMeCopy } from "../../types/about-me";
import { copyFromSpec } from "../page-spec";

const aboutMeKeys = [
  "heading",
  "education",
  "experience",
  "stack",
  "hackathons",
] as const satisfies readonly (keyof AboutMeCopy)[];

export const aboutMeCopy = copyFromSpec<AboutMeCopy>("about-me", aboutMeKeys);
