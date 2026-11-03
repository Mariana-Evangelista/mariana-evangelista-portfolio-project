/**
 * Types for the `hero` section.
 *
 * The hero owns the page headline, so its copy is authored once for both
 * locales and rendered through the shared localization helpers. Keeping the
 * shape here (rather than inline in the copy registry) means the two locales
 * stay in lockstep and the component can never render a missing key.
 */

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
