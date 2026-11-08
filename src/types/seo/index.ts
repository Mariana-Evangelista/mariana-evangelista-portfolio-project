export interface SeoProps {
  title?: string;
  description?: string;

  canonical?: string;
  robots?: string;
  image?: string;
  imageAlt?: string;
  keywords?: string[];
  structuredData?: Record<string, unknown>[];
  type?: "website" | "article";
}
