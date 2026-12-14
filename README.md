<div align="center">

# Mariana Evangelista — Portfolio

**Bilingual portfolio for software development and UI/UX design.**

The site brings together my professional introduction, services, projects, and contact channels. This README mainly documents the implementation decisions behind the experience.

**[Visit the site](https://mevangelista.com/)**

![Astro](https://img.shields.io/badge/Astro-7-BC52EE?logo=astro&logoColor=white)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-E2E_tests-2EAD33?logo=playwright&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-CI-2088FF?logo=githubactions&logoColor=white)

<img width="1920" height="1080" alt="mevangelista-banner" src="https://github.com/user-attachments/assets/b02c79fa-6704-4849-95b6-676224b05860" />


</div>

---

## Overview

The portfolio is a static site built with Astro. It has two localized versions — English at `/` and Brazilian Portuguese at `/pt-br/` — and uses React components only where browser interaction is needed. The structure separates content, routes, visual components, and metadata, so each part can evolve without concentrating logic in a single page.

## Architecture decisions

| Need | Decision | How it was applied |
| --- | --- | --- |
| Deliver fast pages that are simple to host | Static rendering with Astro | Routes are generated for `/` and `/pt-br/`; client-side JavaScript is restricted to the interactions that need it. |
| Keep text separate from presentation | Content in data files | `src/static-data/copy.json` holds interface text by section and language; `projects.json` stores localized project content. |
| Catch content errors early | Typed reading and explicit validation | The copy readers require non-empty values in both languages and halt generation when expected content is missing. |
| Localize without duplicating pages and components | Explicit routes and language selection | The same set of components receives the route's locale and resolves the corresponding text, navigation, and metadata. |
| Avoid loading heavy media before interaction | On-demand loading | Project images and posters use lazy loading; videos start with `preload="none"` and only receive their source when the user triggers playback. |
| Verify behavior across screen sizes | E2E and visual tests with defined viewports | Playwright covers desktop, tablet, and mobile, with checks for navigation, content, responsiveness, SEO, and screenshots. |

## Content and copy

Interface text is organized in `src/static-data/copy.json`, grouped by section and locale (`en` and `pt-BR`). The modules in `src/i18n/sections/` describe the fields expected for each section. `src/i18n/copy.ts` centralizes reading and validates that fields are non-empty strings or lists of non-empty strings.

Project data is kept separately in `src/static-data/projects.json`. Descriptions, tags, links, videos, alternative texts, and case study blocks are treated as data, not as markup embedded in components. The assembly of project cards in `src/components/projects/utils/entries.ts` associates the data with the language and checks that localized entries match.

This separation makes copy and interface easier to review. Missing or incomplete content can be identified during development or build, instead of silently resulting in an empty section.

## Internationalization

The site is available in English (`en`) and Brazilian Portuguese (`pt-BR`). The default language lives at `/`; the pt-BR version uses `/pt-br/`. `src/i18n/routing.ts` centralizes the mapping between locale and path, and pages pass the language to the layout before rendering.

Language selection switches between the corresponding routes. The preference is also stored in a cookie, but it does not determine the response language: the requested path controls the content. This way, `/` stays in English regardless of the browser's preference, and `/pt-br/` stays in Portuguese.

This rule is tested in `tests/project/e2e/locale-resolution.spec.ts`. The HTML element's `lang`, the localized navigation, and the alternate versions for search engines are all derived from the page's locale.

## Technical SEO

The implementation centralizes metadata in `src/components/seo/SeoHead.astro`, included by the shared layout. The localized configuration defines the title and description; each page receives a canonical URL, Open Graph and Twitter Card metadata, as well as `hreflang` links for English, pt-BR, and `x-default`.

The component also generates JSON-LD for `Person`, `WebSite`, `ProfilePage`, the project list, and the service catalog. The structured content is serialized by a function that escapes special characters before inserting it into the HTML.

`src/pages/sitemap.xml.ts` generates the localized URLs and their alternates. `src/pages/robots.txt.ts` publishes the crawling rules and the sitemap URL. A dedicated test checks metadata, canonical, hreflang, JSON-LD, sitemap, robots, manifest, and related resources in `tests/project/e2e/seo.spec.ts`.

## Images and videos

Assets are versioned locally in `src/assets/`. Components that display images use the `Image` component from `astro:assets`. Project card images and posters use `loading="lazy"` and `decoding="async"`, with alternative text for content images and an empty `alt` when the image is decorative.

Responsive illustrations use constrained layouts and `sizes` attributes in the corresponding components. The project presentation keeps a stable media aspect ratio to organize images and videos within the cards.

Project videos start with no source attached to the `<video>` element and with `preload="none"`. The poster works as a preview; when playback is triggered, the script `src/components/projects/scripts/project-video.ts` assigns the video URL, enables loading, and shows the native controls. This avoids downloading video files before an explicit intent to watch.

## Testing and quality

The Playwright suite covers section behavior, navigation and the mobile menu, language selection, error routes, metadata presence, accessibility checks implemented in the project, and layout stability. Visual tests keep snapshots of key areas across desktop, tablet, and mobile viewports.

The configuration in `playwright.config.ts` defines three projects and uses Astro's preview server to test the generated output. Visual tests have their own command and are not part of the CI E2E run, which filters out cases tagged `@visual`.

The `.github/workflows/ci.yml` workflow runs lint, type checking, build, and E2E tests on pull requests and pushes to `master` and `develop`. When tests fail, the Playwright report is published as a workflow artifact.

## Lighthouse metrics and WCAG accessibility

Measurement of the home page at `https://mevangelista.com`, taken on 12/12/2026 with Lighthouse 13.6.0, Chrome 159, and an emulated Desktop profile. The scores reported for mobile are the same as for desktop.

| Lighthouse | Emulated desktop | Mobile |
| --- | --- | --- |
| Performance | 100 | 100 |
| Accessibility | 100 | 100 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |


<img width="1917" height="928" alt="lightsouse-report" src="https://github.com/user-attachments/assets/a3a7f080-643f-4596-96bc-e50f6e5d53ed" />

The detailed metrics below are those shown in the Lighthouse report received.

| Performance metric | Result |
| --- | --- |
| First Contentful Paint (FCP) | 0.3 s |
| Largest Contentful Paint (LCP) | 0.3 s |
| Total Blocking Time (TBT) | 0 ms |
| Cumulative Layout Shift (CLS) | 0 |
| Speed Index | 0.3 s |

The report also shows **2/2 in Agentic Browsing**. Among the estimated opportunities, it points to savings of 35 KiB with caching and 119 KiB in image delivery.

### WCAG audit

The accessibility audit reports **100/100** and identifies no significant barriers. All evaluated WCAG A and AA criteria passed; the report records one AAA-only finding and one manual contrast check.

| Standard | Passed | Failed |
| --- | --- | --- |
| WCAG A | 7 | 0 |
| WCAG AA | 11 | 0 |
| WCAG AAA | 12 | 1 |
| EN 301 549 | 10 | 0 |

The AAA finding concerns the text contrast in the services section: the tool measured 5:1, below the enhanced 7:1 target required by AAA. This ratio meets the AA minimum of 4.5:1 for normal text. The visual choice is kept; the result does not fail levels A or AA, nor does it prevent reading the content under the evaluated criteria.

<img width="967" height="946" alt="Captura de tela 2026-12-12 181720" src="https://github.com/user-attachments/assets/d46ddef8-06f5-4b28-9807-f0b3c1357807" />



| Command | Description |
| --- | --- |
| `npm run lint` | Runs ESLint. |
| `npm run typecheck` | Checks types and Astro components. |
| `npm run build` | Generates the static site. |
| `npm run test:e2e:ci` | Runs the E2E suite without the visual tests. |
| `npm run test:e2e:visual` | Runs the visual regression tests. |
| `npm run test:e2e:visual:update` | Updates the visual snapshots. |

## Stack

**Framework:** Astro 7 · React 19 · TypeScript 6
**Styles:** Tailwind CSS 4
**Testing:** Playwright
**Quality and CI:** ESLint · Astro Check · GitHub Actions

## Running locally

**Requirements:** Node.js `22.23.4` or higher and npm.

```bash
git clone https://github.com/Mariana-Evangelista/mariana-evangelista-portfolio-project.git
cd mariana-evangelista-portfolio-project
npm install
npm run dev
```

To run the Playwright tests, build first; the test configuration starts `astro preview`.

```bash
npm run build
npm run test:e2e:ci
```

## Repository structure

```
src/
├── assets/              # Local images, illustrations, posters, and videos
├── components/          # Sections, UI, SEO, and interactive behavior
├── config/              # Site configuration and localized metadata
├── i18n/                # Copy resolution, routes, and locale
├── layouts/             # Shared layouts
├── pages/               # English and Portuguese routes
├── static-data/         # Copy, settings, and project data
├── styles/              # Global styles and visual tokens
└── types/               # Content and component types

tests/project/
├── e2e/                 # Flows, content, SEO, accessibility, and responsiveness
├── foundation/          # Token and structure checks
└── visual/              # Visual tests and snapshots

.github/workflows/ci.yml # Automated checks on GitHub Actions
```

## Links

- [Live portfolio](https://mevangelista.com)

- [GitHub](https://github.com/Mariana-Evangelista)

- [LinkedIn](https://www.linkedin.com/in/mariananascimentoevangelista/)

- [Instagram](https://www.instagram.com/mevangelista.dev/)

- [Contact by email](mailto:marianadonascimentoevangelista@gmail.com)
