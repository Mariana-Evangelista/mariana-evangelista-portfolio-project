/**
 * JSON-LD serialization for the <head>.
 *
 * Structured data is the only place the page injects raw JSON into a script
 * element, so the escaping lives in one helper: "<" becomes "\u003c" and an
 * untrusted value can never close the tag.
 */
export const toJsonLd = (entries: Record<string, unknown>[]): string[] =>
  entries.map((entry) => JSON.stringify(entry).replace(/</g, "\\u003c"));
