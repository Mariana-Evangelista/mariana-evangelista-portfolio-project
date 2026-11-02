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

const sections = pageSpec.content.sections as readonly SpecSection[];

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
