/**
 * Types for the `about-me` section.
 *
 * The section pairs a single illustration with five copy keys: the heading and
 * the four facts that describe Mariana's education, experience, stack, and
 * hackathon record. The facts are rendered as one list, so their keys are kept
 * in a dedicated union and the component can never render a fifth entry the
 * spec does not provide.
 *
 * The decorative contract is shared by the polaroid stack and the arrow: both
 * are PageSpec assets rendered through the same `AboutSketch` component, which
 * owns the relative sizing and the accessible name treatment.
 */

import type { ImageMetadata } from "astro";

export interface AboutMeCopy {
  /** Section title, set in the BBH Bartle display face. */
  heading: string;
  /** Degree and graduation year. */
  education: string;
  /** Years of practice and how she works today. */
  experience: string;
  /** Languages, frameworks, and tools she works with. */
  stack: string;
  /** Hackathon record and what it says about her way of working. */
  hackathons: string;
}

/**
 * Fact keys, in the order the copy is listed in the reference.
 *
 * Derived from the copy contract so a new spec-backed fact cannot be added to
 * `AboutMeCopy` without the list renderer seeing it, and the heading can never
 * be rendered as a list item.
 */
export type AboutMeDetailKey = Exclude<keyof AboutMeCopy, "heading">;

/** PageSpec asset id, surfaced as `data-about-sketch` for debugging and tests. */
export type AboutSketchName = "polaroids" | "arrow";

export interface AboutSketchProps {
  /** Imported SVG from the PageSpec asset list. */
  src: ImageMetadata;
  /** Short identity of the sketch, mirrored into the DOM. */
  name: AboutSketchName;
  /** Relative size utilities owned by the placement. */
  width: string;
  /** PageSpec alt text for the illustration. */
  alt: string;
  /** Positioning utilities owned by the block the sketch decorates. */
  class?: string;
  loading?: "eager" | "lazy";
  /** Display width per breakpoint for the browser's `sizes` attribute. */
  sizes?: string;
}

export interface AboutPortraitProps {
  src: ImageMetadata;
  alt: string;
  /** Display width per breakpoint for the browser's `sizes` attribute. */
  sizes?: string;
}
