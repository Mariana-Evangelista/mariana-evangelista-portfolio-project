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
