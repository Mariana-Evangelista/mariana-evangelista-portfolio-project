/**
 * Types for the `projects` section.
 *
 * The project showcase is data-driven: `src/static-data/projects.json` holds one
 * array per locale, and every card is rendered from that data instead of being
 * authored in the markup. The types below split the raw JSON shape (what the
 * file stores) from the rendered entry shape (what the components consume), so
 * the resolver can pair both locales, pick an icon by link type, and fall back
 * to the preview asset in one place.
 */

import type { ImageMetadata } from "astro";
import type { LocalizedText } from "../i18n";

/** Copy contract for the `projects` section, as authored in the spec. */
export interface ProjectsCopy {
  /** Section title, set in the BBH Bartle display face. */
  heading: string;
}

/** One link as stored in `projects.json`. */
export interface ProjectLinkRecord {
  /** Destination family used to pick the icon (`github`, `figma`, ...). */
  type: string;
  /** Absolute URL the card links to. */
  url: string;
}

/** One project as stored in `projects.json` for a single locale. */
export interface ProjectRecord {
  /** Stable key used to pair the two locales. */
  id: string;
  /** Project name. */
  title: string;
  /** Short summary shown under the title. */
  description: string;
  /** Path to the preview image, relative to the repository root. */
  image: string;
  /** Technology chips printed above the title. */
  tags: string[];
  /** Destinations offered by the card. */
  links: ProjectLinkRecord[];
}

/** Shape of `src/static-data/projects.json`. */
export interface ProjectsData {
  "pt-BR": ProjectRecord[];
  en: ProjectRecord[];
}

/** A link resolved for rendering, with its display host. */
export interface ProjectLinkEntry {
  /** Destination family used to pick the icon. */
  type: string;
  /** Absolute URL the card links to. */
  url: string;
  /** Host shown as the link label (no copy is authored for it). */
  host: string;
}

/** Attributes that keep the image alt text in sync with the locale store. */
export interface ProjectImageAltAttrs {
  "data-i18n-alt-en": string;
  "data-i18n-alt-pt-br": string;
}

/** A project resolved for rendering. */
export interface ProjectEntry {
  /** Stable key mirrored into the DOM for tests and debugging. */
  id: string;
  /** Localized project name. */
  title: LocalizedText;
  /** Localized one-paragraph summary. */
  description: LocalizedText;
  /** Imported preview image, already resolved to the placeholder when needed. */
  image: ImageMetadata;
  /** Alt text rendered for the default locale. */
  imageAlt: string;
  /** Alternate-locale alt text for the shared document locale store. */
  imageAltAttrs: ProjectImageAltAttrs;
  /** Localized technology chips. */
  tags: LocalizedText[];
  /** Destinations offered by the card. */
  links: ProjectLinkEntry[];
}

/** Props for a single project card. */
export interface ProjectCardProps {
  project: ProjectEntry;
}

/** Props for one destination row inside a project card. */
export interface ProjectLinkProps {
  link: ProjectLinkEntry;
}

/** Props for the list that maps over the project data. */
export interface ProjectsListProps {
  projects: readonly ProjectEntry[];
}

/**
 * PageSpec asset id of a section illustration, mirrored into
 * `data-project-sketch` for tests and debugging.
 */
export type ProjectsSketchName = "mockup" | "assets-frame" | "underline";

/** Props for the decorative sketch renderer shared by the section chrome. */
export interface ProjectsSketchProps {
  /** Imported asset from the PageSpec asset list. */
  src: ImageMetadata;
  /** Short identity of the sketch, mirrored into the DOM. */
  name: ProjectsSketchName;
  /** Relative size utilities owned by the placement. */
  width: string;
  /** PageSpec alt text for the illustration. */
  alt?: string;
  /** Positioning utilities owned by the block the sketch decorates. */
  class?: string;
  loading?: "eager" | "lazy";
  /** Display width per breakpoint for the browser's `sizes` attribute. */
  sizes?: string;
}
