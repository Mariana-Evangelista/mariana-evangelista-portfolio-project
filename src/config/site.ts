/**
 * Site-wide constants used by layouts, metadata, robots.txt, and the sitemap.
 * Keeping them in one module prevents the canonical URL and social metadata
 * from drifting apart as the landing page evolves.
 */

const keywords: string[] = [
  "Software Developer",
  "UI/UX Designer",
  "React",
  "Next.js",
  "TypeScript",
  "Portfolio",
];

export const site = {
  name: "Mariana Evangelista",
  title: "Mariana Evangelista - Software Developer | UI/UX Designer",
  description:
    "Software Developer and designer building web apps with React, Next.js, TypeScript and Node.js. Explore my projects and get in touch.",
  url: "https://mevangelista.com",
  locale: "en_US",
  language: "en",
  robots: "index,follow",
  keywords,
  themeColor: "#011526",
  ogImage: {
    path: "",
    alt: "Mariana Evangelista - Software Developer | UI/UX Designer",
    width: 1200,
    height: 800,
    type: "image/png",
  },
  twitterCard: "summary_large_image",
} as const;

export const absoluteUrl = (path: string): string =>
  new URL(path, site.url).href;
