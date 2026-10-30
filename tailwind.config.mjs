/**
 * Tailwind CSS v4 is configured CSS-first in `src/styles/global.css`:
 * the `@theme` block there defines the brand color, typography, spacing,
 * radius, shadow, and container tokens that generate utility classes
 * (`bg-surface-canvas`, `font-display`, `p-5`, `rounded-pill`, `shadow-asset`,
 * `max-w-page`, ...).
 *
 * Tailwind v4 discovers sources automatically, so this file only documents the
 * scanned paths for editors and tooling that still read a Tailwind config.
 *
 * @type {import('tailwindcss').Config}
 */
export default {
  content: ["./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}"],
};
