import type { ImageMetadata } from "astro";

export interface AboutMeCopy {

  heading: string;

  socialLabel: string;

  learnMore: string;

  education: string;

  experience: string;

  stack: string;

  hackathons: string;
}

export type AboutMeDetailKey = Exclude<
  keyof AboutMeCopy,
  "heading" | "socialLabel" | "learnMore"
>;

export type AboutSketchName = "polaroids" | "arrow";

export interface AboutSketchProps {

  src: ImageMetadata;

  name: AboutSketchName;

  width: string;

  alt: string;

  class?: string;
  loading?: "eager" | "lazy";

  sizes?: string;
}

export interface AboutPortraitProps {
  src: ImageMetadata;
  alt: string;

  sizes?: string;
}
