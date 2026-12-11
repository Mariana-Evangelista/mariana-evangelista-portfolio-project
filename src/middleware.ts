import { defineMiddleware } from "astro:middleware";

import { defaultLocale } from "./i18n/locale";
import { isLocalePath, localeFromPath, localePath } from "./i18n/routing";

const localeRedirect = (location: string, status: number): Response => {
  const response = new Response(null, {
    status,
    headers: {
      Location: location,
      "Cache-Control": "no-store",
      Vary: "Cookie, Accept-Language",
    },
  });

  return response;
};

const applySecurityHeaders = (response: Response): void => {
  if (!import.meta.env.PROD) return;

  response.headers.set(
    "Strict-Transport-Security",
    "max-age=31536000; includeSubDomains",
  );
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()",
  );
  response.headers.set("X-Frame-Options", "DENY");
};

const applyCacheHeaders = (response: Response, pathname: string): void => {
  if (response.headers.has("Cache-Control")) return;

  if (pathname.startsWith("/_astro/")) {
    response.headers.set(
      "Cache-Control",
      "public, max-age=31536000, immutable",
    );
    return;
  }

  if (pathname.startsWith("/fonts/")) {
    response.headers.set("Cache-Control", "public, max-age=604800");
    return;
  }

  if (response.headers.get("Content-Type")?.includes("text/html")) {
    if (response.status >= 400) {
      response.headers.set("Cache-Control", "no-store");
      return;
    }

    response.headers.set(
      "Cache-Control",
      "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    );
  }
};

export const onRequest = defineMiddleware(async (context, next) => {
  if (context.isPrerendered) {
    context.locals.locale = defaultLocale;
    return next();
  }

  const { pathname } = context.url;

  if (pathname === "/pt-br") {
    return localeRedirect(localePath("pt-BR"), 301);
  }

  const locale =
    pathname === "/"
      ? "en"
      : isLocalePath(pathname)
        ? localeFromPath(pathname)
        : defaultLocale;

  context.locals.locale = locale;

  const response = await next();

  response.headers.set("Content-Language", locale);
  applySecurityHeaders(response);
  applyCacheHeaders(response, pathname);

  return response;
});
