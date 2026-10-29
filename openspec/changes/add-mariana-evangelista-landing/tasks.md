# Tasks for add-mariana-evangelista-landing

## Configure Tailwind design tokens

- [ ] 1.1 [section:global] Instantiate Tailwind and map every PageSpec brand token into theme values: colors (surface-canvas, surface-canvas-muted, content-primary, content-muted, action-primary/hover/pressed, technology-primary, utility-footer-icon), spacing scale 1-7, pill radius, and the asset shadow. Expose them as utility classes only (no <style> tags, no inline style attributes).

**Files:** tailwind.config.mjs, src/styles/global.css, package.json

**Acceptance:**
- tailwind.config.mjs defines the 8 color tokens with the exact hex/alpha values from brand.tokens.colors
- Spacing 1-7 resolves to 8/16/24/32/48/64/96px and radius 'pill' to 999px
- shadow-asset equals 0 4px 4px #00000040
- Pages render with the navy canvas background applied via a Tailwind class, not a style attribute

## Set up fonts and typography scale

- [ ] 1.2 [section:global] Load BBH Bartle, Delicious Handrawn, Josefin Sans, Roboto and Roboto Mono, register them as display, handwritten, body, ui and mono families in Tailwind, and set body defaults to Josefin Sans on content-primary.

**Files:** src/layouts/BaseLayout.astro, tailwind.config.mjs, src/styles/global.css

**Acceptance:**
- All five font families load once in the document head with preconnect
- font-display, font-handwritten, font-body, font-ui and font-mono utilities resolve to the correct families
- Base body text uses Josefin Sans with content-primary color

## Build the page shell and 1116px centered grid

- [ ] 1.3 [section:global] Create BaseLayout.astro with the HTML skeleton, a centered 1116px content container with 162px gutters on desktop, section slot, and responsive padding fallbacks below 1440px.

**Files:** src/layouts/BaseLayout.astro, src/pages/index.astro

**Acceptance:**
- At 1440px viewport the content column measures 1116px and is centered
- Container collapses to fluid padding on tablet and mobile without horizontal scroll
- index.astro renders the layout with empty section slots ready to be filled

## Add bilingual copy dictionary and locale state

- [ ] 1.4 [section:global] Extract all pt-BR and en strings from the PageSpec into a single typed dictionary keyed by locale, default to en, and expose a small client-side locale store that sections subscribe to. All visible copy must come from the dictionary, never hardcoded in markup.

**Files:** src/i18n/copy.ts, src/i18n/store.ts

**Acceptance:**
- Every copy key in content.sections exists for both pt-BR and en
- TypeScript type errors if a locale is missing a key
- Changing the stored locale updates rendered copy without a page reload or full navigation

## Add SEO head metadata

- [ ] 1.5 [section:global] Wire the seo block into BaseLayout: title, description, canonical https://mevangelista.com, keywords, robots index,follow, Open Graph/Twitter tags, and html lang synced with the active locale.

**Files:** src/layouts/BaseLayout.astro

**Acceptance:**
- Rendered head contains the exact seo.title, seo.description, canonical and robots values
- html lang attribute matches the active locale (en / pt-BR)
- OG and Twitter tags reuse the same title and description

## Implement header navigation and logo

- [ ] 2.1 [section:header] Build the desktop header: ME anagram logo linking home, nav links for Home, About Me, Services, Projects, Contact Me, and the gold pill CTA, using dictionary copy and anchor links to section ids.

**Files:** src/components/sections/Header.astro, src/assets/shared/logo.svg

**Acceptance:**
- Logo uses src/assets/shared/logo.svg with alt from the asset definition
- Nav links render from the dictionary and scroll to #hero, #about-me, #services, #projects, #contact-me
- CTA uses action-primary with action-hover on hover and a 2px focus ring with 3px offset

## Add mobile menu behavior

- [ ] 2.2 [section:header] Add the #mobile-menu-button with aria-expanded and aria-controls, a collapsible nav panel, Escape-to-close, focus return to the trigger, and keyboard navigable links.

**Files:** src/components/sections/Header.astro, src/components/header/MobileMenu.tsx

**Acceptance:**
- Clicking #mobile-menu-button toggles menu visibility and sets aria-expanded to true/false
- Menu closes on Escape and focus returns to the trigger button
- All menu items are reachable and activatable with Tab and Enter

## Add language toggle

- [ ] 2.3 [section:header] Add the #language-toggle control with visible label from languageLabel, an aria-label describing the switch action, and wiring to the locale store so all sections re-render in the chosen language.

**Files:** src/components/header/LanguageToggle.tsx, src/components/sections/Header.astro

**Acceptance:**
- Button has id language-toggle, an aria-label and a visible focus ring
- Clicking it flips locale between en and pt-BR and every section copy updates without reload
- Selected locale is reflected in the button state and persists during the session

## Implement hero content and primary CTA

- [ ] 3.1 [section:hero] Build the hero block with name in display type, role, subtitle, support text, #hero-cta and the 'See my work' secondary link, matching the editorial centered composition.

**Files:** src/components/sections/Hero.astro

**Acceptance:**
- Name renders in BBH Bartle and role/support text in Josefin Sans using content-primary/content-muted
- #hero-cta background changes to #D4A84A on hover and shows a 2px ring with 3px offset on focus
- Secondary link scrolls to #projects

## Position hero illustrations and underline

- [ ] 3.2 [section:hero] Place the thought bubble above the name, the lamp to the right of the support text, the shared underline beneath that text, and the coffee cup to the left of the CTA, using absolutely positioned decorative wrappers with assets as-is.

**Files:** src/components/sections/Hero.astro, src/assets/hero/thought-bubble.svg, src/assets/hero/lamp.svg, src/assets/shared/underline.svg, src/assets/hero/coffee.svg

**Acceptance:**
- Each illustration appears at its specified relative position and is marked aria-hidden or given the asset alt text
- Decorative wrappers do not intercept clicks on the CTA or links
- Layout holds at 1440px, 1024px and 390px without overlap or horizontal scroll

## Add hero-to-about torn paper separator

- [ ] 3.3 [section:hero] Insert the partition.png torn-paper separator between the hero and about sections, full-bleed, with correct stacking above the navy canvas.

**Files:** src/components/sections/Hero.astro, src/assets/shared/partition.png

**Acceptance:**
- Separator spans the viewport width with no visible seam against either section
- Image is decorative with empty alt and does not create layout shift

## Implement about section with polaroid and arrow accents

- [ ] 4.1 [section:about-me] Build the about section with the heading, education, experience and hackathons copy on the right and the polaroid illustration on the left, plus the left-pointing arrow above the heading.

**Files:** src/components/sections/About.astro, src/assets/aboutme/polaroids-section.svg, src/assets/aboutme/left-arrow.svg

**Acceptance:**
- Heading and three copy paragraphs render from the dictionary for both locales
- Polaroid sits left of the text on desktop and stacks below or above it on mobile
- Arrow is positioned top-left of the heading and is aria-hidden

## Implement services list with paper background

- [ ] 5.1 [section:services] Build the numbered services list (1-4) on the realistic paper background, each item showing title and description from the dictionary, with the right-pointing arrow beside the section heading.

**Files:** src/components/sections/Services.astro, src/assets/services/realistic-paper-bg-services.png, src/assets/services/right-arrow.svg

**Acceptance:**
- All four numbered items render in order with dictionary titles and descriptions in both locales
- Paper background fills the list area without tiling artifacts
- Section is readable against the paper texture with sufficient contrast

## Create projects data source and types

- [ ] 6.1 [section:projects] Create src/static-data/projects.json with pt-BR and en entries matching the expectedJsonStructure (id, title, description, image, tags, links with type and url) plus a TypeScript interface and typed import helper.

**Files:** src/static-data/projects.json, src/types/projects.ts

**Acceptance:**
- JSON validates against the expected structure for both pt-BR and en
- Each project has unique id, at least one tag and at least one link
- TypeScript type is derived from the JSON and used at the import site

## Render project cards with mapped icons

- [ ] 6.2 [section:projects] Build ProjectCard.astro and render the list in Projects.astro by importing projects.json and mapping the active locale array, iterating links to pick the react-icons icon by type. No hardcoded project markup.

**Files:** src/components/sections/Projects.astro, src/components/projects/ProjectCard.astro, src/static-data/projects.json

**Acceptance:**
- Cards are produced by .map() over the JSON array and the card count equals the JSON entry count
- Each card renders its image, title, description, tags and link icons chosen by link.type
- Links open in a new tab with rel noopener noreferrer and descriptive aria-labels
- No project titles or descriptions are hardcoded in the Astro template

## Add projects decorative assets

- [ ] 6.3 [section:projects] Place the mobile mockup on the left and the assets frame on the right of the Projects section heading, the underline beneath the title, and the torn paper separator before the contact section.

**Files:** src/components/sections/Projects.astro, src/assets/projects/mockup-frame-left.svg, src/assets/projects/assets-frame-right.svg, src/assets/shared/underline.svg, src/assets/shared/partition.png

**Acceptance:**
- Both mockup illustrations flank the section heading on desktop and hide or reflow on mobile
- Underline sits directly beneath the Projects title
- Separator renders full-bleed between projects and contact with no seam

## Implement contact section

- [ ] 7.1 [section:contact-me] Build the contact section with heading, support text, email mailto link, phone tel link, GitHub and LinkedIn links using react-icons, plus the gold CTA, with the emphasis strokes above the title and the vintage phone illustration to the right of the contact details.

**Files:** src/components/sections/Contact.astro, src/assets/contactme/emphasis-bright.svg, src/assets/contactme/vintage-phone.svg

**Acceptance:**
- Email uses mailto and phone uses a tel href with the digits from the spec
- GitHub and LinkedIn links use react-icons and open in a new tab with rel noopener noreferrer
- Emphasis graphic is positioned top-left of the heading and phone illustration right of the details, both aria-hidden
- Copy renders from the dictionary in both locales

## Implement footer with paper background

- [ ] 8.1 [section:footer] Build the footer on the realistic paper background with name, role, the repeated nav links, logo and CTA, using utility-footer-icon color for icon links.

**Files:** src/components/sections/Footer.astro, src/assets/footer/realistic-paper-bg-footer.png, src/assets/shared/logo.svg

**Acceptance:**
- Footer renders name, role, all five nav links and the CTA from the dictionary in both locales
- Paper background covers the full footer width with readable contrast
- Nav links scroll to their matching section ids

## Responsive and visual parity pass

- [ ] 9.1 [section:global] Run the page at 1440, 1024, 768 and 390px, screenshot with Playwright, and compare against src/assets/reference.png at the 1440x900 reference viewport, correcting spacing, gutters and asset placement until within the 0.1 visual tolerance.

**Files:** src/pages/index.astro, src/styles/global.css, src/components/sections/Hero.astro, src/components/sections/Projects.astro

**Acceptance:**
- 1440x900 screenshot diff against the reference is within the 0.1 tolerance
- No horizontal scroll or overlapping elements at any of the four widths
- Documented screenshot evidence for each breakpoint

## Accessibility and behavior verification

- [ ] 9.2 [section:global] Verify the three defined behaviors and their accessibility assertions with keyboard-only traversal and a Playwright run, fixing any failures in labels, focus order or ARIA state.

**Files:** src/components/sections/Header.astro, src/components/header/LanguageToggle.tsx, src/components/header/MobileMenu.tsx, src/components/sections/Hero.astro

**Acceptance:**
- language-switch, mobile-menu and hero-cta-hover each pass their expectedResult and accessibilityAssertion
- All interactive elements are reachable by Tab with a visible focus indicator
- No automated accessibility violations remain on the single / route

## Final SEO and conversion audit

- [ ] 9.3 [section:global] Run the seo-audit and landing-page-conversion-audit skills against the built page and resolve the highest-impact findings that fall within the current page scope.

**Files:** src/layouts/BaseLayout.astro, src/pages/index.astro

**Acceptance:**
- SEO audit reports no missing or duplicate title, description or canonical
- Conversion audit findings are triaged and blocking issues are fixed
- Production build completes with no errors or warnings from the allowed library set
