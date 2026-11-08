import type { APIRoute } from "astro";

import pageSpec from "../../page-spec.json";
import { seoFor, site } from "../config/site";

export const prerender = true;

const shortName = pageSpec.project.name.split(" - ")[0] ?? pageSpec.project.name;

const manifest = {
  name: pageSpec.project.name,
  short_name: shortName,
  description: seoFor("en").description,
  lang: pageSpec.project.language,
  dir: "ltr",
  start_url: "/",
  scope: "/",
  display: "browser",
  background_color: "#011526",
  theme_color: site.themeColor,
  icons: [
    {
      src: "/icon-192.png",
      sizes: "192x192",
      type: "image/png",
      purpose: "any",
    },
    {
      src: "/icon-512.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "any",
    },
    {
      src: "/icon-512.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "maskable",
    },
  ],
};

export const GET: APIRoute = () =>
  new Response(JSON.stringify(manifest, null, 2), {
    headers: {
      "Content-Type": "application/manifest+json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
