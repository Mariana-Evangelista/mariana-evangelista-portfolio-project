import type { ProjectsCopy } from "../../types/projects";
import { copyFromSection } from "../copy";

const projectsKeys = [
  "heading",
  "watchVideo",
  "repositoryLink",
  "liveProjectLink",
] as const satisfies readonly (keyof ProjectsCopy)[];

export const projectsCopy = copyFromSection<ProjectsCopy>(
  "projects",
  projectsKeys,
);
