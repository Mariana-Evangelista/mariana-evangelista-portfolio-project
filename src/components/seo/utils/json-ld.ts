import { absoluteUrl, seoFor, site } from "../../../config/site";
import { contactCopy, heroCopy } from "../../../i18n";
import { localePath } from "../../../i18n/routing";
import type { Locale } from "../../../types/i18n";

const personId = (): string => `${absoluteUrl("/")}#person`;

const sameAs = (locale: Locale): string[] => {
  const contact = contactCopy[locale];

  return [contact.github, contact.linkedin, contact.instagram].filter(
    Boolean,
  );
};

export const buildPersonJsonLd = (
  locale: Locale,
): Record<string, unknown> => {
  const hero = heroCopy[locale];
  const contact = contactCopy[locale];

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": personId(),
    name: hero.name,
    jobTitle: hero.role,
    url: absoluteUrl("/"),
    ...(site.ogImage.path ? { image: absoluteUrl(site.ogImage.path) } : {}),
    sameAs: sameAs(locale),
    email: contact.email,
    telephone: contact.phone,
    knowsAbout: [...seoFor(locale).keywords],
  };
};

export const buildWebSiteJsonLd = (
  locale: Locale,
): Record<string, unknown> => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${absoluteUrl("/")}#website`,
  name: site.name,
  url: absoluteUrl("/"),
  inLanguage: locale,
});

export const buildProfilePageJsonLd = (
  locale: Locale,
): Record<string, unknown> => ({
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: absoluteUrl(localePath(locale)),
  inLanguage: locale,
  mainEntity: { "@id": personId() },
});

export const toJsonLd = (entries: Record<string, unknown>[]): string[] =>
  entries.map((entry) => JSON.stringify(entry).replace(/</g, "\\u003c"));
