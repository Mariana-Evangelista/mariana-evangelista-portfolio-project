/**
 * Per-page overrides for the canonical <head> metadata.
 *
 * Every field is optional: `SeoHead` falls back to `src/config/site.ts`, so a
 * page only passes the values it actually wants to change.
 */
export interface SeoProps {
  title?: string;
  description?: string;
  /**
   * Canonical URL authored in `page-spec.json`. The home route uses it
   * verbatim; any other route resolves its own path against it.
   */
  canonical?: string;
  robots?: string;
  image?: string;
  imageAlt?: string;
  keywords?: string[];
  structuredData?: Record<string, unknown>[];
  type?: "website" | "article";
}
