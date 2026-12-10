import type { HeroCopy } from "../../types/hero";
import { copyFromSection } from "../copy";

const heroKeys = [
  "name",
  "role",
  "subtitle",
  "supportText",
  "cta",
  "seeMyWork",
] as const satisfies readonly (keyof HeroCopy)[];

export const heroCopy = copyFromSection<HeroCopy>("hero", heroKeys);
