import copyData from "../static-data/copy.json";
import type { Locale, LocaleCopy } from "../types/i18n";

type SectionCopy = Partial<Record<Locale, Record<string, unknown>>>;

const sections = copyData.sections as unknown as Record<string, SectionCopy>;

const readLocale = <T extends object>(
  copy: SectionCopy,
  keys: readonly (keyof T & string)[],
  label: string,
  locale: Locale,
): T => {
  const source = copy[locale];

  if (!source) {
    throw new Error(`copy.json: ${label} is missing the "${locale}" copy.`);
  }

  const result = {} as T;

  for (const key of keys) {
    const value = source[key];

    if (typeof value !== "string" || value.trim().length === 0) {
      throw new Error(
        `copy.json: ${label} (${locale}) is missing a value for "${key}".`,
      );
    }

    (result as Record<string, string>)[key] = value;
  }

  return result;
};

export function readCopy<T extends object>(
  copy: SectionCopy | undefined,
  keys: readonly (keyof T & string)[],
  label = "content",
): LocaleCopy<T> {
  if (!copy) {
    throw new Error(`copy.json: ${label} has no copy block.`);
  }

  return {
    en: readLocale<T>(copy, keys, label, "en"),
    "pt-BR": readLocale<T>(copy, keys, label, "pt-BR"),
  };
}

const findSection = (sectionId: string): SectionCopy => {
  const section = sections[sectionId];

  if (!section) {
    throw new Error(`copy.json: section "${sectionId}" has no copy block.`);
  }

  return section;
};

export function copyFromSection<T extends object>(
  sectionId: string,
  keys: readonly (keyof T & string)[],
): LocaleCopy<T> {
  return readCopy<T>(findSection(sectionId), keys, `section "${sectionId}"`);
}

export function listFromSection(
  sectionId: string,
  key: string,
): LocaleCopy<string[]> {
  const section = findSection(sectionId);

  const readLocaleList = (locale: Locale): string[] => {
    const source = section[locale];

    if (!source) {
      throw new Error(
        `copy.json: section "${sectionId}" is missing the "${locale}" copy.`,
      );
    }

    const value = source[key];

    if (
      !Array.isArray(value) ||
      value.length === 0 ||
      value.some((item) => typeof item !== "string" || item.trim().length === 0)
    ) {
      throw new Error(
        `copy.json: section "${sectionId}" (${locale}) needs a non-empty string list for "${key}".`,
      );
    }

    return [...(value as string[])];
  };

  return {
    en: readLocaleList("en"),
    "pt-BR": readLocaleList("pt-BR"),
  };
}

export const notFoundCopyData = copyData.notFound as unknown as SectionCopy;
