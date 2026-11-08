import type { AboutMeCopy } from "../../types/about-me";
import { copyFromSpec } from "../page-spec";

const aboutMeKeys = [
  "heading",
  "socialLabel",
  "learnMore",
  "education",
  "hackathons",
  "experience",
  "stack",
] as const satisfies readonly (keyof AboutMeCopy)[];

export const aboutMeCopy = copyFromSpec<AboutMeCopy>("about-me", aboutMeKeys);
