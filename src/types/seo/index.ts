export interface SeoProps {
  title?: string;
  description?: string;

  canonical?: string | null;
  robots?: string;
  image?: string;
  imageAlt?: string;
  keywords?: string[];
  structuredData?: Record<string, unknown>[];
  type?: "website" | "article";
  alternates?: boolean;
}
