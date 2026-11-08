export {
  defaultLocale,
  isLocale,
  LOCALE_COOKIE_MAX_AGE,
  LOCALE_COOKIE_NAME,
  localeCodes,
  locales,
  otherLocale,
} from "./locale";

export {
  alternateLocalePath,
  isLocalePath,
  localeFromPath,
  localePath,
} from "./routing";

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
export { notFoundCopy } from "./sections/not-found";
export { projectsCopy } from "./sections/projects";
export { servicesCopy, servicesNumbers } from "./sections/services";
