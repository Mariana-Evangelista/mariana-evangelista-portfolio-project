/**
 * Types for the `contact-me` section.
 *
 * The slice closes the page: a heading with its sketched emphasis strokes, a
 * support sentence, and four contact channels. The copy contract keeps every
 * visible string traceable to `page-spec.json`; the channel types split the raw
 * spec values (what the section renders) from the resolved entry (what the list
 * maps over), so the email and phone can be turned into mailto/tel destinations
 * in one place.
 */

import type { ImageMetadata } from "astro";
import type { LocalizedText } from "../i18n";

/** Copy contract for the `contact-me` section, as authored in the spec. */
export interface ContactCopy {
  /** Section title, set in the BBH Bartle display face. */
  heading: string;
  /** One sentence inviting the visitor to get in touch. */
  supportText: string;
  /** Email address, used as the visible label and the mailto destination. */
  email: string;
  /** Phone number, used as the visible label and the tel destination. */
  phone: string;
  /** GitHub profile URL, shown as the link label. */
  github: string;
  /** LinkedIn profile URL, shown as the link label. */
  linkedin: string;
}

/** Contact channels rendered as a list under the support sentence. */
export type ContactChannelId = "email" | "phone" | "github" | "linkedin";

/** A contact channel resolved for rendering. */
export interface ContactChannel {
  /** Stable identity, mirrored into the DOM for tests and styling hooks. */
  id: ContactChannelId;
  /** Destination (`mailto:`, `tel:`, or an absolute profile URL). */
  href: string;
  /** Localized visible label. */
  label: LocalizedText;
  /** Whether the link leaves the page and needs a new-tab contract. */
  external: boolean;
}

/** Props for the list of contact channels. */
export interface ContactChannelsProps {
  channels: readonly ContactChannel[];
}

/** PageSpec asset id, surfaced as `data-contact-sketch` for tests. */
export type ContactSketchName = "emphasis" | "phone";

/** Props for the illustration renderer shared by the two sketches. */
export interface ContactSketchProps {
  /** Imported asset from the PageSpec asset list. */
  src: ImageMetadata;
  /** Short identity of the sketch, mirrored into the DOM. */
  name: ContactSketchName;
  /** PageSpec alt text for the illustration. */
  alt: string;
  /** Relative size utilities owned by the placement. */
  width: string;
  /** Positioning utilities owned by the block the sketch decorates. */
  class?: string;
  loading?: "eager" | "lazy";
  /** Display width per breakpoint for the browser's `sizes` attribute. */
  sizes?: string;
}
