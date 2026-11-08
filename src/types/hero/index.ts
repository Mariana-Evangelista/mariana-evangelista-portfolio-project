/**
 * Types for the `hero` section.
 *
 * The hero owns the page headline, so its copy is authored once for both
 * locales and rendered through the shared localization helpers. Keeping the
 * shape here (rather than inline in the copy registry) means the two locales
 * stay in lockstep and the component can never render a missing key.
 *
 * The decorative contract is shared by the thought bubble, the support-line
 * underline and lamp, and the coffee cup. Each sketch passes its PageSpec
 * identity, its relative size utilities, and the positioning utilities owned
 * by the block it decorates, so the same renderer can serve every placement.
 */

import type { ImageMetadata } from "astro";

export interface HeroCopy {
  /** Display name, set in the BBH Bartle headline. */
  name: string;
  /** Role line directly under the name. */
  role: string;
  /** One-line promise that supports the role. */
  subtitle: string;
  /** Conversational support line above the actions. */
  supportText: string;
  /** Primary call to action. */
  cta: string;
  /** Secondary link that scrolls to the projects section. */
  seeMyWork: string;
}

/** PageSpec asset id, surfaced as `data-hero-sketch` for debugging and tests. */
export type HeroSketchName =
  | "thought-bubble"
  | "lamp"
  | "underline"
  | "coffee";

export interface HeroSketchProps {
  /** Imported SVG from the PageSpec asset list. */
  src: ImageMetadata;
  /** Short identity of the sketch, mirrored into the DOM. */
  name: HeroSketchName;
  /** Relative size utilities, e.g. `w-[16rem] sm:w-[20rem]`. */
  width: string;
  /**
   * PageSpec alt text for sketches that carry meaning of their own. Leave it
   * out for sketches that merely repeat adjacent copy: the renderer then marks
   * the image decorative (`alt=""` + `aria-hidden="true"`).
   */
  alt?: string;
  /** Positioning owned by the block the sketch decorates. */
  class?: string;
  loading?: "eager" | "lazy";
  fetchpriority?: "high" | "low" | "auto";
  /**
   * Display width per breakpoint, passed to the browser's `sizes` attribute.
   * The source is rendered at twice its largest display width, so the browser
   * can pick a 1x or 2x variant instead of always downloading the 2x file.
   */
  sizes?: string;
}
