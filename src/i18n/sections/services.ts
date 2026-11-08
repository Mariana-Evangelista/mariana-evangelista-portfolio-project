import type { ServicesCopy } from "../../types/services";
import { copyFromSpec, listFromSpec } from "../page-spec";

const servicesKeys = [
  "heading",
  "item1Title",
  "item1Description",
  "item2Title",
  "item2Description",
  "item3Title",
  "item3Description",
  "item4Title",
  "item4Description",
] as const satisfies readonly (keyof ServicesCopy)[];

export const servicesCopy = copyFromSpec<ServicesCopy>("services", servicesKeys);
export const servicesNumbers = listFromSpec("services", "numbers");
