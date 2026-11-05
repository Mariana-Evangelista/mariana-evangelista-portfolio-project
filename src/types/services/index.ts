/**
 * Types for the `services` section.
 *
 * The section is a heading plus four numbered entries. Each entry carries three
 * pieces of visible copy — the spec number, the title, and the description —
 * so the list renderer can never invent a fifth service or reorder the set
 * without the spec saying so.
 *
 * The copy contract lists one title/description pair per position instead of a
 * nested array because `copyFromSpec` reads flat string keys from
 * `page-spec.json`. The positions are also exported as a union so the item
 * builder can index the flat keys without a hand-written map.
 */

import type { LocalizedText } from "../i18n";

/** Flat copy contract for the `services` section, as authored in the spec. */
export interface ServicesCopy {
  /** Section title, set in the BBH Bartle display face. */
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

/** 1-based position of a service in the list, mirroring the spec numbers. */
export type ServicePosition = 1 | 2 | 3 | 4;

/** One rendered service: its spec number plus the localized text pair. */
export interface ServiceEntry {
  /** Position in the list; also selects the `item<N>Title` copy keys. */
  position: ServicePosition;
  /** Marker shown in the circle above the title. */
  number: LocalizedText;
  /** Service name. */
  title: LocalizedText;
  /** One-paragraph explanation of the service. */
  description: LocalizedText;
}

/** Props for a single entry in the paper list. */
export interface ServiceItemProps {
  service: ServiceEntry;
}

/** Props for the paper-textured list. */
export interface ServicesListProps {
  services: readonly ServiceEntry[];
}
