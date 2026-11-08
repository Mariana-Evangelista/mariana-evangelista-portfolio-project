/**
 * Single entry point for copy and the active locale.
 *
 * Sections import from here and never reach into another section's module. The
 * public surface is:
 *
 * - section copy (`heroCopy`, `headerCopy`, ...) read from `page-spec.json`
 * - `copyFromSpec` — the helper new section modules use to read the spec
 * - `localizedText` / `localizedPair` / `localizedAria` — render the request
 *   locale while carrying the alternate one in data attributes
 * - `localeStore` — the shared client-side store that swaps those attributes
 */

export {
  alternateLocale,
  defaultLocale,
  isLocale,
  LOCALE_COOKIE_MAX_AGE,
  LOCALE_COOKIE_NAME,
  localeCodes,
  locales,
  otherLocale,
  resolveInitialLocale,
} from "./locale";

export { assetAltFromSpec, copyFromSpec, listFromSpec } from "./page-spec";
export {
  localizedAria,
  localizedContent,
  localizedPair,
  localizedText,
} from "./localized";

export {
  localeFromAcceptLanguage,
  localeFromLanguageTag,
  resolveRequestLocale,
} from "./request-locale";

export { aboutMeCopy } from "./sections/about-me";
export { contactCopy } from "./sections/contact-me";
export { footerCopy, footerLinks, footerNav } from "./sections/footer";
export { headerCopy, headerLinks, headerNav } from "./sections/header";
export { heroCopy } from "./sections/hero";
export { projectsCopy } from "./sections/projects";
export { servicesCopy, servicesNumbers } from "./sections/services";

export {
  getLocale,
  localeStore,
  LOCALE_CHANGE_EVENT,
  readStoredLocale,
  setLocale,
  subscribeLocale,
  toggleLocale,
} from "./store";
