/**
 * Resolves the document language once per request.
 *
 * Every page is server-rendered, so the active locale must be known before the
 * first byte of HTML is produced. Storing it on `locals` makes it available to
 * every Astro component without prop-drilling it through the section tree.
 */

import { defineMiddleware } from "astro:middleware";

import { defaultLocale } from "./i18n/locale";
import { resolveRequestLocale } from "./i18n/request-locale";

export const onRequest = defineMiddleware(async (context, next) => {
  // Prerendered routes (robots.txt, sitemap.xml) are built without a real
  // request, so they keep the default language instead of reading headers.
  context.locals.locale = context.isPrerendered
    ? defaultLocale
    : resolveRequestLocale(context.request);

  const response = await next();

  if (!context.isPrerendered) {
    // The rendered document changes with these headers, so intermediaries
    // must not reuse one language's response for another visitor.
    response.headers.append("Vary", "Accept-Language");
    response.headers.append("Vary", "Cookie");
    response.headers.set("Content-Language", context.locals.locale);
  }

  return response;
});
