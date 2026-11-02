/**
 * Single entry point for copy and the active locale.
 *
 * Sections import from here (or from the focused `./copy` / `./store` modules)
 * and never reach into another section's file. The public surface is:
 *
 * - `copy` / `copyFor` — per-section copy objects for both locales
 * - `localizedText` / `localizedPair` / `localizedAria` — render the default
 *   locale while carrying the alternate one in data attributes
 * - `localeStore` — the shared client-side store that swaps those attributes
 */

export {
  alternateLocale,
  defaultLocale,
  isLocale,
  localeCodes,
  locales,
  resolveInitialLocale,
} from "./locale";

export {
  copy,
  copyFor,
  headerLinks,
  headerText,
  headerTextAlt,
  localizedAria,
  localizedPair,
  localizedText,
} from "./copy";
export type { SectionId } from "./copy";

export {
  getLocale,
  localeStore,
  LOCALE_CHANGE_EVENT,
  LOCALE_STORAGE_KEY,
  readStoredLocale,
  setLocale,
  subscribeLocale,
  toggleLocale,
} from "./store";

export { headerCopy, headerNav } from "./header";
export { heroCopy } from "./hero";
