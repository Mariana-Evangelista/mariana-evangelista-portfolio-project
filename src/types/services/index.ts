import type { LocalizedText } from "../i18n";

export interface ServicesCopy {

  heading: string;
  item1Title: string;
  item1Description: string;
  item2Title: string;
  item2Description: string;
  item3Title: string;
  item3Description: string;
  item4Title: string;
  item4Description: string;
}

export type ServicePosition = 1 | 2 | 3 | 4;

export interface ServiceEntry {

  position: ServicePosition;

  number: LocalizedText;

  title: LocalizedText;

  description: LocalizedText;
}

export interface ServiceItemProps {
  service: ServiceEntry;
}

export interface ServicesListProps {
  services: readonly ServiceEntry[];
}
