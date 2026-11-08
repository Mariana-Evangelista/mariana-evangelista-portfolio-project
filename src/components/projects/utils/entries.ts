import type { ImageMetadata } from "astro";
import type {
  ProjectEntry,
  ProjectLinkEntry,
  ProjectRecord,
  ProjectsData,
} from "../../../types/projects";
import type { Locale } from "../../../types/i18n";
import { localizedPair } from "../../../i18n";
import placeholderImage from "../../../assets/projects/project-preview.png";

const imageModules = import.meta.glob<ImageMetadata>(
  [

    "../../../assets/projects/**/*.{png,jpg,jpeg,webp,svg}",

    "!../../../assets/projects/mockup-frame-left.png",
    "!../../../assets/projects/assets-frame-right.svg",
    "!../../../assets/projects/assets-frame-right.webp",
  ],
  { eager: true, import: "default" },
);

const PROJECT_ASSETS_FOLDER = "assets/projects/";

const normalizeAssetPath = (path: string): string => {
  const posix = path.replace(/\\/g, "/").replace(/^\.\//, "");
  const folderIndex = posix.lastIndexOf(PROJECT_ASSETS_FOLDER);

  return folderIndex === -1
    ? posix
    : `src/${posix.slice(folderIndex)}`;
};

const imagesByPath = new Map(
  Object.entries(imageModules).map(([path, image]) => [
    normalizeAssetPath(path),
    image,
  ]),
);

const imagesByName = new Map(
  Object.entries(imageModules).map(([path, image]) => {
    const normalized = normalizeAssetPath(path);

    return [normalized.split("/").pop() ?? normalized, image] as const;
  }),
);

const resolveImage = (path: string): ImageMetadata => {
  const normalized = normalizeAssetPath(path);
  const fileName = normalized.split("/").pop() ?? "";

  return (
    imagesByPath.get(normalized) ??
    imagesByName.get(fileName) ??
    placeholderImage
  );
};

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

const buildEntry = (
  en: ProjectRecord,
  ptBR: ProjectRecord,
  locale: Locale,
): ProjectEntry => {
  const title = localizedPair(en.title, ptBR.title, locale);

  return {
    id: en.id,
    title,
    description: localizedPair(en.description, ptBR.description, locale),
    image: resolveImage(en.image || ptBR.image),
    imageAlt: title.text,
    imageAltAttrs: {
      "data-i18n-alt-en": en.title,
      "data-i18n-alt-pt-br": ptBR.title,
    },
    tags: en.tags.map((tag, index) =>
      localizedPair(tag, ptBR.tags[index] ?? tag, locale),
    ),
    links: toLinks(en.links.length > 0 ? en.links : ptBR.links),
  };
};

export function buildProjectEntries(
  data: ProjectsData,
  locale: Locale,
): ProjectEntry[] {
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

    return buildEntry(project, ptBR, locale);
  });
}
