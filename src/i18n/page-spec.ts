import pageSpec from "../../page-spec.json";
import type { Locale, LocaleCopy } from "../types/i18n";

interface SpecSection {
  id: string;
  copy?: Partial<Record<Locale, Record<string, unknown>>>;
}

interface SpecAsset {
  id: string;
  alt?: string;
}

const sections = pageSpec.content.sections as readonly SpecSection[];
const assets = pageSpec.assets as readonly SpecAsset[];

export function copyFromSpec<T extends object>(
  sectionId: string,
  keys: readonly (keyof T & string)[],
): LocaleCopy<T> {
  const section = sections.find((entry) => entry.id === sectionId);

  if (!section?.copy) {
    throw new Error(
      `page-spec.json: section "${sectionId}" has no copy block.`,
    );
  }

  const readLocale = (locale: Locale): T => {
    const source = section.copy?.[locale];

    if (!source) {
      throw new Error(
        `page-spec.json: section "${sectionId}" is missing the "${locale}" copy.`,
      );
    }

    const copy = {} as T;

    for (const key of keys) {
      const value = source[key];

      if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(
          `page-spec.json: section "${sectionId}" (${locale}) is missing a value for "${key}".`,
        );
      }

      (copy as Record<string, string>)[key] = value;
    }

    return copy;
  };

  return {
    en: readLocale("en"),
    "pt-BR": readLocale("pt-BR"),
  };
}

export function listFromSpec(
  sectionId: string,
  key: string,
): LocaleCopy<string[]> {
  const section = sections.find((entry) => entry.id === sectionId);

  if (!section?.copy) {
    throw new Error(
      `page-spec.json: section "${sectionId}" has no copy block.`,
    );
  }

  const readLocale = (locale: Locale): string[] => {
    const source = section.copy?.[locale];

    if (!source) {
      throw new Error(
        `page-spec.json: section "${sectionId}" is missing the "${locale}" copy.`,
      );
    }

    const value = source[key];

    if (
      !Array.isArray(value) ||
      value.length === 0 ||
      value.some((item) => typeof item !== "string" || item.trim().length === 0)
    ) {
      throw new Error(
        `page-spec.json: section "${sectionId}" (${locale}) needs a non-empty string list for "${key}".`,
      );
    }

    return [...(value as string[])];
  };

  return {
    en: readLocale("en"),
    "pt-BR": readLocale("pt-BR"),
  };
}

export function assetAltFromSpec(assetId: string): string | undefined {
  const asset = assets.find((entry) => entry.id === assetId);

  if (!asset) {
    throw new Error(`page-spec.json: asset "${assetId}" is not declared.`);
  }

  return asset.alt;
}
