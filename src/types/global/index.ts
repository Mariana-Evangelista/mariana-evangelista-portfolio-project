/**
 * Contract for the single landing route.
 *
 * The page is assembled from a fixed sequence of section components. The ids
 * below are the ones declared in `page-spec.json` (the header and footer are
 * page chrome and live outside the sequence), so a typo in the assembly array
 * is a build-time error instead of a silently missing section.
 */
export type PageSectionId =
  | "hero"
  | "about-me"
  | "services"
  | "projects"
  | "contact-me";

/**
 * One entry of the rendered body sequence.
 *
 * `Component` is deliberately generic: Astro component factories are internal
 * to the framework, so this contract only requires the id to be one the spec
 * knows while letting the assembly keep the concrete component type it needs
 * to render.
 */
export interface PageSection<TComponent = unknown> {
  id: PageSectionId;
  Component: TComponent;
}
