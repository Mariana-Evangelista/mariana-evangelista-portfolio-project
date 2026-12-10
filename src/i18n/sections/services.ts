import type { ServicesCopy } from "../../types/services";
import { copyFromSection, listFromSection } from "../copy";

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

export const servicesCopy = copyFromSection<ServicesCopy>(
  "services",
  servicesKeys,
);
export const servicesNumbers = listFromSection("services", "numbers");
