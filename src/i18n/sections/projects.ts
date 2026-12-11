import type { ProjectsCopy } from "../../types/projects";
import { copyFromSection } from "../copy";

const projectsKeys = [
  "heading",
  "watchVideo",
  "readCaseStudy",
] as const satisfies readonly (keyof ProjectsCopy)[];

export const projectsCopy = copyFromSection<ProjectsCopy>(
  "projects",
  projectsKeys,
);
