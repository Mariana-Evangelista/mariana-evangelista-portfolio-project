import type { ImageMetadata } from "astro";
import type {
  ProjectEntry,
  ProjectLinkEntry,
  ProjectRecord,
  ProjectVideoEntry,
  ProjectsData,
} from "../../../types/projects";
import type { Locale } from "../../../types/i18n";
import { localizedPair } from "../../../i18n";
import placeholderImage from "../../../assets/projects/project-preview.png";

const imageModules = import.meta.glob<ImageMetadata>(
  [
    "../../../assets/projects/**/*.{png,jpg,jpeg,webp,svg}",
    "../../../assets/videos/**/*.{png,jpg,jpeg,webp}",
    "!../../../assets/projects/mockup-frame-left.png",
    "!../../../assets/projects/assets-frame-right.webp",
  ],
  { eager: true, import: "default" },
);

const videoModules = import.meta.glob<string>(
  "../../../assets/videos/**/*.{mp4,webm}",
  { eager: true, query: "?url", import: "default" },
);

const ASSETS_FOLDER = "assets/";

const normalizeAssetPath = (path: string): string => {
  const posix = path.replace(/\\/g, "/").replace(/^\.\//, "");
  const folderIndex = posix.lastIndexOf(ASSETS_FOLDER);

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

const videosByPath = new Map(
  Object.entries(videoModules).map(([path, video]) => [
    normalizeAssetPath(path),
    video,
  ]),
);

const videosByName = new Map(
  Object.entries(videoModules).map(([path, video]) => {
    const normalized = normalizeAssetPath(path);

    return [normalized.split("/").pop() ?? normalized, video] as const;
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

const videoType = (path: string): ProjectVideoEntry["type"] => {
  const extension = path
    .split(/[?#]/)[0]
    .split(".")
    .pop()
    ?.toLowerCase();

  if (extension === "mp4") return "video/mp4";
  if (extension === "webm") return "video/webm";

  throw new Error(`projects.json: unsupported video format "${path}".`);
};

const resolvePoster = (path: string | undefined): ImageMetadata | undefined => {
  if (!path) return undefined;

  const normalized = normalizeAssetPath(path);
  const fileName = normalized.split("/").pop() ?? "";

  return imagesByPath.get(normalized) ?? imagesByName.get(fileName);
};

const resolveVideo = (
  path: string,
  posterPath?: string,
): ProjectVideoEntry => {
  const poster = resolvePoster(posterPath);
  if (/^https?:\/\//i.test(path)) {
    return { src: path, type: videoType(path), ...(poster ? { poster } : {}) };
  }

  const normalized = normalizeAssetPath(path);
  const fileName = normalized.split("/").pop() ?? "";
  const src = videosByPath.get(normalized) ?? videosByName.get(fileName);

  if (!src) {
    throw new Error(
      `projects.json: video "${path}" was not found in src/assets/videos.`,
    );
  }

  return { src, type: videoType(normalized), ...(poster ? { poster } : {}) };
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
    ...(link.label ? { label: link.label } : {}),
  }));

const buildEntry = (
  en: ProjectRecord,
  ptBR: ProjectRecord,
  locale: Locale,
): ProjectEntry => {
  const title = localizedPair(en.title, ptBR.title, locale);
  const subtitle = en.subtitle ?? ptBR.subtitle;
  const imageAltEn = en.imageAlt ?? en.title;
  const imageAltPt = ptBR.imageAlt ?? ptBR.title;
  const video = en.video ?? ptBR.video;
  const videoPoster = en.videoPoster ?? ptBR.videoPoster;
  const caseStudy =
    locale === "pt-BR"
      ? (ptBR.caseStudy ?? en.caseStudy)
      : (en.caseStudy ?? ptBR.caseStudy);

  return {
    id: en.id,
    title,
    ...(subtitle
      ? {
          subtitle: localizedPair(
            en.subtitle ?? subtitle,
            ptBR.subtitle ?? subtitle,
            locale,
          ),
        }
      : {}),
    description: en.description.map((paragraph, index) =>
      localizedPair(
        paragraph,
        ptBR.description[index] ?? paragraph,
        locale,
      ),
    ),
    ...(caseStudy ? { caseStudy } : {}),
    image: resolveImage(en.image || ptBR.image),
    imageAlt: locale === "pt-BR" ? imageAltPt : imageAltEn,
    imageAltAttrs: {
      "data-i18n-alt-en": imageAltEn,
      "data-i18n-alt-pt-br": imageAltPt,
    },
    ...(video ? { video: resolveVideo(video, videoPoster) } : {}),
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
