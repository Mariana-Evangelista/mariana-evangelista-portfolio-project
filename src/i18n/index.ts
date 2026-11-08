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
