import type { AboutMeCopy } from "../../types/about-me";
import { copyFromSection } from "../copy";

const aboutMeKeys = [
  "heading",
  "socialLabel",
  "learnMore",
  "education",
  "hackathons",
  "experience",
  "stack",
] as const satisfies readonly (keyof AboutMeCopy)[];

export const aboutMeCopy = copyFromSection<AboutMeCopy>(
  "about-me",
  aboutMeKeys,
);
