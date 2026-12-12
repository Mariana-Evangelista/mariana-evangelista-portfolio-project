import type { ImageMetadata } from "astro";
import type { LocalizedText } from "../i18n";

export interface ProjectsCopy {
  heading: string;
  watchVideo: string;
  repositoryLink: string;
  liveProjectLink: string;
}

export interface ProjectLinkRecord {

  type: string;

  url: string;

  label?: string;
}

export interface ProjectMetric {

  label: string;

  score: number;

  description: string;
}

export interface ProjectListItem {

  label?: string;

  text: string;
}

export type ProjectCaseStudyBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "metrics"; items: ProjectMetric[] }
  | { type: "list"; items: ProjectListItem[] };

export interface ProjectCaseStudy {

  blocks: ProjectCaseStudyBlock[];
}

export interface ProjectRecord {

  id: string;

  title: string;

  subtitle?: string;

  description: string[];

  caseStudy?: ProjectCaseStudy;

  image: string;

  imageAlt?: string;

  video?: string;

  videoPoster?: string;

  tags: string[];

  links: ProjectLinkRecord[];
}

export interface ProjectsData {
  "pt-BR": ProjectRecord[];
  en: ProjectRecord[];
}

export interface ProjectLinkEntry {

  type: string;

  url: string;

  host: string;

  label?: string;
}

export interface ProjectImageAltAttrs {
  "data-i18n-alt-en": string;
  "data-i18n-alt-pt-br": string;
}

export interface ProjectVideoEntry {
  src: string;
  type: "video/mp4" | "video/webm";
  poster?: ImageMetadata;
}

export interface ProjectEntry {

  id: string;

  title: LocalizedText;

  subtitle?: LocalizedText;

  description: LocalizedText[];

  caseStudy?: ProjectCaseStudy;

  image: ImageMetadata;

  imageAlt: string;

  imageAltAttrs: ProjectImageAltAttrs;

  video?: ProjectVideoEntry;

  tags: LocalizedText[];

  links: ProjectLinkEntry[];
}

export interface ProjectCardProps {
  project: ProjectEntry;
}

export interface ProjectLinkProps {
  link: ProjectLinkEntry;
  projectTitle?: string;
}

export interface ProjectsListProps {
  projects: readonly ProjectEntry[];
}

export type ProjectsSketchName = "mockup" | "assets-frame" | "underline";

export interface ProjectsSketchProps {

  src: ImageMetadata;

  name: ProjectsSketchName;

  width: string;

  alt?: string;

  class?: string;
  loading?: "eager" | "lazy";

  sizes?: string;
}
