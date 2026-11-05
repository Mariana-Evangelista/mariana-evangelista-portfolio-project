/**
 * Projects copy, sourced from the `projects` section of `page-spec.json`.
 *
 * Only the heading is authored copy: the project titles, descriptions, tags and
 * links are content data and live in `src/static-data/projects.json`, which the
 * section imports and maps over. Reading the heading through `copyFromSpec`
 * keeps the spec as the single source for UI strings and fails the build if the
 * key disappears.
 */

import type { ProjectsCopy } from "../../types/projects";
import { copyFromSpec } from "../page-spec";

const projectsKeys = ["heading"] as const satisfies readonly (keyof ProjectsCopy)[];

export const projectsCopy = copyFromSpec<ProjectsCopy>("projects", projectsKeys);
