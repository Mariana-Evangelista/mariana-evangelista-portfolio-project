export type PageSectionId =
  | "hero"
  | "about-me"
  | "services"
  | "projects"
  | "contact-me";

export interface ContentSectionEntry {
  id: string;
  order: number;
}

export interface PageSection<TComponent = unknown> {
  id: PageSectionId;
  Component: TComponent;
}
