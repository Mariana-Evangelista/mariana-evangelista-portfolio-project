import { absoluteUrl, seoFor, site } from "../../../config/site";
import {
  contactCopy,
  heroCopy,
  projectsCopy,
  servicesCopy,
} from "../../../i18n";
import { localePath } from "../../../i18n/routing";
import type { Locale } from "../../../types/i18n";
import type { ProjectsData } from "../../../types/projects";
import { buildProjectEntries } from "../../projects/utils/entries";
import projectsData from "../../../static-data/projects.json";

const personId = (): string => `${absoluteUrl("/")}#person`;

const sameAs = (locale: Locale): string[] => {
  const contact = contactCopy[locale];

  return [contact.github, contact.linkedin, contact.instagram].filter(
    Boolean,
  );
};

const projectUrl = (id: string): string => `${absoluteUrl("/")}#${id}`;

export const buildPersonJsonLd = (
  locale: Locale,
): Record<string, unknown> => {
  const hero = heroCopy[locale];
  const contact = contactCopy[locale];
  const seo = seoFor(locale);

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": personId(),
    name: hero.name,
    jobTitle: hero.role,
    description: seo.description,
    url: absoluteUrl("/"),
    ...(site.ogImage.path ? { image: absoluteUrl(site.ogImage.path) } : {}),
    sameAs: sameAs(locale),
    email: contact.email,
    telephone: contact.phone,
    knowsAbout: [...seo.keywords],
  };
};

export const buildWebSiteJsonLd = (
  locale: Locale,
): Record<string, unknown> => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${absoluteUrl("/")}#website`,
  name: site.name,
  description: seoFor(locale).description,
  url: absoluteUrl("/"),
  inLanguage: locale,
  publisher: { "@id": personId() },
});

export const buildProfilePageJsonLd = (
  locale: Locale,
): Record<string, unknown> => ({
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  name: site.name,
  description: seoFor(locale).description,
  url: absoluteUrl(localePath(locale)),
  inLanguage: locale,
  mainEntity: { "@id": personId() },
});

export const buildProjectsJsonLd = (
  locale: Locale,
): Record<string, unknown> => {
  const projects = buildProjectEntries(projectsData as ProjectsData, locale);

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: projectsCopy[locale].heading,
    itemListElement: projects.map((project, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type":
          project.id === "quimera" ? "SoftwareApplication" : "CreativeWork",
        "@id": projectUrl(project.id),
        name: project.title.text,
        description: project.description[0]?.text ?? "",
        url: projectUrl(project.id),
        image: absoluteUrl(project.image.src),
        keywords: project.tags.map((tag) => tag.text).join(", "),
        creator: { "@id": personId() },
        inLanguage: locale,
        mainEntityOfPage: absoluteUrl(localePath(locale)),
        ...(project.id === "quimera"
          ? {
              applicationCategory: "EducationalApplication",
              operatingSystem: "Web",
            }
          : {}),
      },
    })),
  };
};

export const buildServicesJsonLd = (
  locale: Locale,
): Record<string, unknown> => {
  const copy = servicesCopy[locale];
  const services = [
    [copy.item1Title, copy.item1Description],
    [copy.item2Title, copy.item2Description],
    [copy.item3Title, copy.item3Description],
    [copy.item4Title, copy.item4Description],
  ] as const;

  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: copy.heading,
    itemListElement: services.map(([name, description], index) => ({
      "@type": "Offer",
      position: index + 1,
      itemOffered: {
        "@type": "Service",
        name,
        description,
        provider: { "@id": personId() },
      },
    })),
  };
};

export const toJsonLd = (entries: Record<string, unknown>[]): string[] =>
  entries.map((entry) => JSON.stringify(entry).replace(/</g, "\\u003c"));
