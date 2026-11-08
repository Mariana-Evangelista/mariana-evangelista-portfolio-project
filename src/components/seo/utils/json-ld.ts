export const toJsonLd = (entries: Record<string, unknown>[]): string[] =>
  entries.map((entry) => JSON.stringify(entry).replace(/</g, "\\u003c"));
