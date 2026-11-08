import type { ProjectsCopy } from "../../types/projects";
import { copyFromSpec } from "../page-spec";

const projectsKeys = ["heading"] as const satisfies readonly (keyof ProjectsCopy)[];

export const projectsCopy = copyFromSpec<ProjectsCopy>("projects", projectsKeys);
