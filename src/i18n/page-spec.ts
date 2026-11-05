/**
 * Bridge between `page-spec.json` and section copy modules.
 *
 * `page-spec.json` is the single source of truth for visible copy. Section
 * modules ask this helper for the keys they render instead of copying the
 * strings into TypeScript, so changing a sentence in the spec is enough — no
 * component or translation file needs to be touched.
 *
 * The helper fails loudly at build time when the spec is missing a section, a
 * locale, or one of the keys a component expects. That keeps a broken spec from
 * silently rendering `undefined` into the page.
 */

import pageSpec from "../../page-spec.json";
import type { Locale, LocaleCopy } from "../types/i18n";

/** Minimal view of a PageSpec section: only the copy block matters here. */
interface SpecSection {
  id: string;
  copy?: Partial<Record<Locale, Record<string, unknown>>>;
}

/** Minimal view of a PageSpec asset: only the accessible name matters here. */
interface SpecAsset {
  id: string;
  alt?: string;
}

const sections = pageSpec.content.sections as readonly SpecSection[];
const assets = pageSpec.assets as readonly SpecAsset[];

/**
 * Reads the copy block of `sectionId` for both locales, keeping only `keys`.
 *
 * @param sectionId Section id in `page-spec.json` (e.g. `"hero"`).
 * @param keys Visible copy keys the consuming component renders.
 */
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

/**
 * Reads a list-valued copy key of `sectionId` for both locales, keeping only
 * the strings the section renders.
 *
 * A few sections render a short sequence — the numbers above the services, for
 * instance — that the spec authors as an array rather than a sentence.
 * `copyFromSpec` only accepts strings, so those keys go through this sibling
 * helper instead. It keeps the same contract: one key, both locales, and a loud
 * build-time failure when the spec leaves a locale or an entry empty.
 *
 * The two locales may list a different number of entries; consumers pair them
 * by index, which is how the spec numbers line up with its copy.
 *
 * @param sectionId Section id in `page-spec.json` (e.g. `"services"`).
 * @param key List-valued copy key the consuming component renders.
 */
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

/**
 * Reads the accessible name of a PageSpec asset.
 *
 * Illustrations that carry meaning of their own (the greeting bubble) take
 * their alt text from the spec instead of repeating the sentence in a
 * component. Assets without an `alt` are decorative by definition, so the
 * renderer receives `undefined` and hides them from assistive technology.
 *
 * @param assetId Asset id in `page-spec.json` (e.g. `"hero-thought-bubble"`).
 */
export function assetAltFromSpec(assetId: string): string | undefined {
  const asset = assets.find((entry) => entry.id === assetId);

  if (!asset) {
    throw new Error(`page-spec.json: asset "${assetId}" is not declared.`);
  }

  return asset.alt;
}
