import { z } from "zod";

/**
 * Per-language overrides for the SEO copy that changes with the document
 * language. The flat fields on `SeoSchema` remain the default-language copy,
 * so specs and validators that only know the original shape keep working.
 */
const SeoTranslationSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  keywords: z.array(z.string()).optional(),
});

export const SeoSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  canonical: z.url().optional(),
  keywords: z.array(z.string()).default([]),
  translations: z.record(z.string(), SeoTranslationSchema).default({}),
  ogImage: z.string().optional(),
  structuredData: z.array(z.record(z.string(), z.unknown())).default([]),
  robots: z.string().default("index,follow"),
});

export type Seo = z.infer<typeof SeoSchema>;
