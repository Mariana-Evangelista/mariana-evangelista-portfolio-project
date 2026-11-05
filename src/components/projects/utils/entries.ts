/**
 * Resolves `projects.json` into the entries the section renders.
 *
 * Three jobs live here, out of the Astro templates:
 *
 * 1. Pair the `en` and `pt-BR` arrays by project `id`, so each card carries one
 *    localized title, description and set of tags instead of duplicating its
 *    markup per language.
 * 2. Resolve the `image` string stored in the data file to an imported asset,
 *    falling back to `project-preview.png` when the file is missing.
 * 3. Derive the visible link label (the URL host) from the link URL, keeping
 *    the data file free of presentation copy.
 *
 * The builder throws when the two locales disagree on the project list, which
 * keeps a half-translated data file from silently rendering the wrong card.
 */

import type { ImageMetadata } from "astro";
import type {
  ProjectEntry,
  ProjectLinkEntry,
  ProjectRecord,
  ProjectsData,
} from "../../../types/projects";
import { localizedPair } from "../../../i18n";
import placeholderImage from "../../../assets/projects/project-preview.png";

const imageModules = import.meta.glob<ImageMetadata>(
  [
    "../../../assets/projects/*.{png,jpg,jpeg,webp,svg}",
    // Decorations belong to the section chrome, not to project cards.
    "!../../../assets/projects/mockup-frame-left.png",
    "!../../../assets/projects/assets-frame-right.svg",
  ],
  { eager: true, import: "default" },
);

/** Imported assets keyed by file name, matching the path stored in the data. */
const imagesByName = new Map(
  Object.entries(imageModules).map(([path, image]) => [
    path.split("/").pop() ?? path,
    image,
  ]),
);

/** Resolves a data-file image path, or the placeholder when unavailable. */
const resolveImage = (path: string): ImageMetadata => {
  const fileName = path.replace(/\\/g, "/").split("/").pop();

  return (fileName ? imagesByName.get(fileName) : undefined) ?? placeholderImage;
};

/** Visible link label: the bare host, or the raw URL for unusual schemes. */
const hostOf = (url: string): string => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

const toLinks = (links: ProjectRecord["links"]): ProjectLinkEntry[] =>
  links.map((link) => ({
    type: link.type,
    url: link.url,
    host: hostOf(link.url),
  }));

/** Builds one rendered entry from a project id present in both locales. */
const buildEntry = (en: ProjectRecord, ptBR: ProjectRecord): ProjectEntry => {
  const title = localizedPair(en.title, ptBR.title);

  return {
    id: en.id,
    title,
    description: localizedPair(en.description, ptBR.description),
    image: resolveImage(en.image || ptBR.image),
    imageAlt: en.title,
    imageAltAttrs: {
      "data-i18n-alt-en": en.title,
      "data-i18n-alt-pt-br": ptBR.title,
    },
    tags: en.tags.map((tag, index) =>
      localizedPair(tag, ptBR.tags[index] ?? tag),
    ),
    links: toLinks(en.links.length > 0 ? en.links : ptBR.links),
  };
};

/** Pairs both locale arrays and returns the cards in data-file order. */
export function buildProjectEntries(data: ProjectsData): ProjectEntry[] {
  if (data.en.length !== data["pt-BR"].length) {
    throw new Error(
      "projects.json: the en and pt-BR project lists must have the same length.",
    );
  }

  const ptBRById = new Map(
    data["pt-BR"].map((project) => [project.id, project]),
  );

  return data.en.map((project) => {
    const ptBR = ptBRById.get(project.id);

    if (!ptBR) {
      throw new Error(
        `projects.json: project "${project.id}" is missing the pt-BR entry.`,
      );
    }

    return buildEntry(project, ptBR);
  });
}
