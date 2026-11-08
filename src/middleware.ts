import { defineMiddleware } from "astro:middleware";

import { defaultLocale } from "./i18n/locale";
import { resolveRequestLocale } from "./i18n/request-locale";

export const onRequest = defineMiddleware(async (context, next) => {

  context.locals.locale = context.isPrerendered
    ? defaultLocale
    : resolveRequestLocale(context.request);

  const response = await next();

  if (!context.isPrerendered) {

    response.headers.append("Vary", "Accept-Language");
    response.headers.append("Vary", "Cookie");
    response.headers.set("Content-Language", context.locals.locale);
  }

  return response;
});
