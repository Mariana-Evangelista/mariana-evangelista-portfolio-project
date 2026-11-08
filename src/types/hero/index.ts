import type { ImageMetadata } from "astro";

export interface HeroCopy {

  name: string;

  role: string;

  subtitle: string;

  supportText: string;

  cta: string;

  seeMyWork: string;
}

export type HeroSketchName =
  | "thought-bubble"
  | "lamp"
  | "underline"
  | "coffee";

export interface HeroSketchProps {

  src: ImageMetadata;

  name: HeroSketchName;

  width: string;

  alt?: string;

  class?: string;
  loading?: "eager" | "lazy";
  fetchpriority?: "high" | "low" | "auto";

  sizes?: string;
}
