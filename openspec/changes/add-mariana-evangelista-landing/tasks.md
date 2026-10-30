# Tasks for add-mariana-evangelista-landing

## Configure Tailwind theme tokens and typography

- [ ] 1.1 [section:global] Set up the Tailwind theme with the brand color tokens (surface-canvas, content-primary, action-primary and states, technology-primary, utility-footer-icon), spacing scale (8px–96px), pill radius, asset shadow, and font families (BBH Bartle, Delicious Handrawn, Josefin Sans, Roboto, Roboto Mono) with their font files loaded via the Astro font setup. No section markup in this task.

**Files:** tailwind.config.mjs, src/styles/global.css, src/layouts/BaseLayout.astro

**Acceptance:**
- All colors from brand.tokens.colors are available as Tailwind utilities (e.g. bg-surface-canvas, text-content-primary, bg-action-primary).
- Spacing keys 1–7 map to 8px, 16px, 24px, 32px, 48px, 64px, 96px.
- rounded-pill and shadow-asset resolve to 999px and 0 4px 4px #00000040.
- Display, handwritten, body, ui, and mono font families are usable as font-display, font-handwritten, font-body, font-ui, font-mono.
- Only Tailwind classes are used; no <style> tags or style attributes are introduced.

## Build base layout shell and bilingual content dictionary

- [ ] 1.2 [section:global] Create the Astro base layout with the 1116px centered content column, navy canvas background, en/pt-BR copy dictionary derived from content.sections, and a tiny client-side language store consumed by sections. This task only establishes the shell and data plumbing, not section visuals.

**Files:** src/layouts/BaseLayout.astro, src/i18n/content.ts, src/i18n/useLanguage.ts, src/pages/index.astro

**Acceptance:**
- index.astro renders BaseLayout with no section components yet and no layout shift below 1116px content width.
- All en and pt-BR strings from every section copy live in a single typed dictionary; en is the default.
- Language state persists across reloads (e.g. localStorage) and reads/writes without a page reload.
- Existing sections can consume copy through the dictionary without hardcoding English strings.

## Implement header with logo, navigation, and CTA

- [ ] 2.1 [section:header] Build the header section (order 0) with the ME logo at far left, nav links (Home, About Me, Services, Projects, Contact Me), the language switcher slot, hamburger button slot, and the primary CTA styled as a gold pill with hover/pressed tokens. Desktop layout only; the mobile menu panel is handled separately.

**Files:** src/components/Header.astro, src/components/Logo.astro, src/pages/index.astro

**Acceptance:**
- Header renders at order 0, pinned as the first element on the page with the logo at the far left.
- All five nav links render from the language dictionary and anchor to #home, #about-me, #services, #projects, #contact-me.
- CTA button uses bg-action-primary with hover bg-action-hover and active bg-action-pressed.
- Logo uses src/assets/shared/logo.svg with alt "ME Anagram Logo".
- Language switch and hamburger button placeholders are positioned together on the right side of the header.

## Add language switch behavior to the header

- [ ] 2.2 [section:header] Implement behavior language-switch: clicking #language-toggle swaps all copy between pt-BR and en via the existing dictionary and store, with no reload.

**Files:** src/components/LanguageSwitcher.tsx, src/i18n/useLanguage.ts, src/components/Header.astro

**Acceptance:**
- Clicking #language-toggle switches every section's text between pt-BR and en without a page reload.
- The toggle exposes aria-label describing the action and reflects the active language.
- The toggle is keyboard focusable with a visible focus ring.
- Language choice survives a page reload.

## Build full-screen mobile menu behavior

- [ ] 2.3 [section:header] Implement behavior mobile-menu: #mobile-menu-button opens a full-screen overlay containing the nav links and CTA, sets aria-expanded, keeps the header visible with logo far left and language switcher next to the hamburger, closes on Escape, and traps keyboard focus.

**Files:** src/components/MobileMenu.tsx, src/components/Header.astro

**Acceptance:**
- Clicking #mobile-menu-button reveals a full-screen menu with all nav links and the CTA button, and does not cover the header.
- aria-expanded toggles true/false correctly and the menu closes when a link is selected.
- Escape closes the menu and returns focus to #mobile-menu-button.
- Menu is fully reachable with Tab/Shift+Tab while open.
- Inside the header, logo stays far left with language switcher adjacent to the hamburger button.

## Implement hero section copy, illustrations, and CTA

- [ ] 3.1 [section:hero] Build the hero section from content.sections.hero, placing the thought bubble above the name, the gold role line, subtitle, support text with the lamp illustration on the right and underline beneath it, and the coffee illustration left of the Let's Talk CTA that links to #contact-me.

**Files:** src/components/Hero.astro, src/pages/index.astro

**Acceptance:**
- Hero renders name in font-display, role in technology-primary, subtitle and support text in content-primary/content-muted.
- Thought bubble, lamp, underline, and coffee illustrations render from src/assets/hero/* with their specified alt text.
- Primary CTA uses #hero-cta and is positioned with the coffee illustration to its left.
- Secondary "See my work" link scrolls to #projects.
- All hero copy comes from the language dictionary and swaps correctly.

## Add hero CTA hover and focus states plus section separator

- [ ] 3.2 [section:hero] Implement behavior hero-cta-hover on #hero-cta and place the torn-paper separator (partition.png) at the boundary between hero and about-me.

**Files:** src/components/Hero.astro, src/components/SectionDivider.astro

**Acceptance:**
- Hovering #hero-cta changes background to #D4A84A (action-hover).
- Focus-visible on #hero-cta shows a 2px ring with 3px offset.
- Active/pressed state uses #B98C2E.
- Torn-paper separator renders full-bleed between hero and about-me without horizontal overflow.

## Implement about-me section with polaroid art and arrow

- [ ] 4.1 [section:about-me] Build the about-me section from content.sections.about-me: Polaroid illustration on the left, left-pointing arrow above-left of the heading, and the education, experience, and hackathons copy on the right.

**Files:** src/components/AboutMe.astro, src/pages/index.astro

**Acceptance:**
- Polaroid illustration (src/assets/aboutme/polaroids-section.svg) sits on the left with the specified alt text.
- Left arrow illustration is positioned above-left of the "About Me" heading.
- Heading, education, experience, and hackathons strings come from the typed dictionary.
- Section stacks vertically on mobile with the illustration above the text.
- Section background sits on surface-canvas with content-primary text.

## Implement services list with paper background

- [ ] 5.1 [section:services] Build the services section from content.sections.services: heading with right-arrow illustration, paper background, and four numbered items (Websites, Design and Redesign, Maintenance and optimization, SASS) each rendering its number, title, and description.

**Files:** src/components/Services.astro, src/components/ServiceItem.astro, src/pages/index.astro

**Acceptance:**
- Four service items render in order with numbers 1–4 from the numbers copy array.
- Realistic paper background (realistic-paper-bg-services.png) sits behind the list without clipping content.
- Right-arrow illustration is positioned to the right of the "Services" heading.
- Each item's title and description come from the dictionary and swap with the language.
- Grid collapses to a single column on mobile without text overflow.

## Create projects static data file

- [ ] 6.1 [section:projects] Create src/static-data/projects.json following the expectedJsonStructure, with pt-BR and en arrays of projects containing id, title, description, image, tags, and links (type, url). Use the placeholder copy and image from cardLayout where real project content is unavailable.

**Files:** src/static-data/projects.json, src/assets/projects/project-preview.png

**Acceptance:**
- projects.json validates against the expectedJsonStructure for both pt-BR and en.
- Every project has a unique id, an image path that resolves, and a links array entries with a type value.
- No project content is hardcoded anywhere outside this file.

## Render iterable project cards in the projects section

- [ ] 6.2 [section:projects] Build the projects section from content.sections.projects, importing projects.json and rendering cards with a .map(); each card shows image, title, description, tags, and a link icon per link.type resolved through react-icons. Include the mobile mockup left, assets right, and the underline beneath the "Projects" heading.

**Files:** src/components/Projects.astro, src/components/ProjectCard.astro, src/pages/index.astro

**Acceptance:**
- Cards are generated by .map() over projects.json selected by active language; no project markup is hardcoded.
- Each card renders its image, title, description, and all tags.
- Each link renders the correct react-icons icon based on link.type and opens in the expected target.
- Mobile mockup and assets illustrations are placed at the left and right of the section, and underline sits beneath "Projects".
- Card grid is responsive and does not overflow at 1116px content width or on small screens.

## Add projects-to-contact torn paper separator

- [ ] 6.3 [section:projects] Place the partition.png separator at the boundary between the projects and contact-me sections.

**Files:** src/components/Projects.astro, src/components/SectionDivider.astro

**Acceptance:**
- Torn-paper separator renders full-bleed between projects and contact-me.
- Separator introduces no horizontal scrollbar at any viewport width.
- Separator is decorative and hidden from assistive technology.

## Implement contact-me section with contact details and emphasis art

- [ ] 7.1 [section:contact-me] Build the contact section from content.sections.contact-me: heading with emphasis illustration top-left, support text, email and phone as actionable links, GitHub and LinkedIn links with react-icons, vintage phone illustration to the right of the contact info, and the Let's Talk CTA.

**Files:** src/components/ContactMe.astro, src/pages/index.astro

**Acceptance:**
- Email uses mailto: and phone uses tel: with the exact values from the spec.
- GitHub and LinkedIn links point to the specified URLs and render react-icons brand icons.
- Emphasis illustration is positioned top-left of the "Contact Me" heading and the vintage phone illustration sits to the right of the contact information.
- All copy swaps with the active language.
- Layout stacks cleanly on mobile with illustrations not overlapping text.

## Implement footer with paper background and navigation

- [ ] 8.1 [section:footer] Build the footer section from content.sections.footer on the realistic paper background: name and role, repeated nav links, CTA, and utility footer icons using the utility-footer-icon color.

**Files:** src/components/Footer.astro, src/pages/index.astro

**Acceptance:**
- Footer renders last on the page on realistic-paper-bg-footer.png.
- Name, role, nav links, and CTA render from the dictionary and swap with language.
- Footer nav links use the same anchors as the header.
- Utility icons use text-utility-footer-icon with accessible labels.
- Footer content remains readable at mobile widths.

## Add SEO metadata, canonical, and page-level accessibility pass

- [ ] 9.1 [section:global] Wire the SEO block into BaseLayout: title, description, canonical, robots, keywords, Open Graph basics, language attribute handling, and a single h1 in the hero. No section visual changes.

**Files:** src/layouts/BaseLayout.astro, src/pages/index.astro

**Acceptance:**
- <title>, meta description, canonical https://mevangelista.com, and robots index,follow match the SEO spec.
- Keywords are present and og:title/og:description reflect the active language.
- Exactly one <h1> exists on the page (the hero name) and headings descend without skipping levels.
- html lang reflects the active language and updates on toggle.
- No console errors from the page load.
