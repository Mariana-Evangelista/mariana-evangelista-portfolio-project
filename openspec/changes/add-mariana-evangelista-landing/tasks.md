# Tasks for add-mariana-evangelista-landing

## Scaffold project, fonts, and design tokens

- [x] 1.1 [section:global] Set up the Astro + Tailwind foundation: configure the navy/gold/pale-blue color tokens, rem-based spacing scale, pill shape (rounded-full), asset shadow, and the five brand fonts (BBH Bartle, Delicious Handrawn, Josefin Sans, Roboto, Roboto Mono) as Tailwind theme extensions, then expose them via a global stylesheet and a base layout that imports it.

**Files:** tailwind.config.mjs, src/styles/global.css, src/layouts/BaseLayout.astro, src/pages/index.astro, package.json

**Acceptance:**

- Tailwind theme exposes every brand token (surface-canvas, content-primary, action-primary/hover/pressed, technology-primary, utility-footer-icon) as usable classes
- All five fonts load and are mapped to display/handwritten/body/ui/mono font families
- BaseLayout renders a navy surface-canvas canvas with no unstyled flash
- Measurements stay relative: rem values or canonical Tailwind numeric steps are allowed, while arbitrary pixel values are not
- No <style> tags or inline style attributes are introduced

## Build header navigation and desktop layout

- [x] 2.1 [section:header] Implement the fixed, full-bleed header (it ignores the max-w content column): ME anagram logo on the far left, nav links (Home, About Me, Services, Projects, Contact Me) in the middle, and the gold pill CTA plus language switcher on the right. Wire copy from the header section for both locales.

**Files:** src/components/Header.astro, src/components/ui/CtaButton.astro, src/assets/shared/logo.svg, src/pages/index.astro

**Acceptance:**

- Header matches the reference at 1440px wide: full-bleed row with the logo on the left gutter, the nav in the middle of the free space, and the CTA on the right gutter
- Logo renders from src/assets/shared/logo.svg with the provided alt text
- CTA uses the action-primary token with rounded-full and is keyboard focusable
- Header markup includes the #language-toggle hook for the switcher

## Implement language switching behavior

- [x] 2.2 [section:header] Add a client-side language toggle that swaps all section copy between pt-BR and en without a page reload, driven by a shared locale store and per-section copy objects rather than duplicated markup.

**Files:** src/components/LanguageToggle.tsx, src/i18n/copy.ts, src/i18n/store.ts, src/components/Header.astro

**Acceptance:**

- Clicking #language-toggle updates every section's text without a reload
- Toggle has an aria-label describing the action and a visible focus ring
- Copy for both locales comes from the PageSpec copy objects, not hardcoded strings
- No forbidden libraries (jquery, bootstrap) are added

## Build mobile menu overlay

- [x] 3.1 [section:header] Implement the hamburger menu that opens a full-screen navigation overlay containing all nav links and the CTA. The header stays visible above the overlay with the logo far left and the language switcher beside the hamburger button.

**Files:** src/components/MobileMenu.tsx, src/components/Header.astro

**Acceptance:**

- Clicking #mobile-menu-button sets aria-expanded=true and shows a full-screen menu
- Header remains visible and not obscured by the overlay
- Menu contains all nav links plus the CTA and is fully keyboard navigable with a visible focus order
- Escape closes the menu and returns focus to the trigger

## Build hero composition and CTAs

- [x] 4.1 [section:hero] Implement the hero vertical slice: thought bubble with "Hello World! I'm", the name in BBH Bartle display type, role line, subtitle, supporting text with underline, and the primary "Let's Talk!" CTA paired with the secondary "See my work" link.

**Files:** src/components/Hero.astro, src/components/ui/CtaButton.astro

**Acceptance:**

- Hero renders name, role, subtitle, support text, and both CTAs from hero copy for the active locale
- Below `sm` the action pair stacks vertically and the secondary link hides its arrow; from `sm` the row and arrow return
- #hero-cta is present and styled with action-primary
- CTA hover changes background to #D4A84A and focus shows a 2px ring with 3px offset
- Content is capped at 1440px (max-w-content); the header bar stays full-bleed while its row centers on the 1512px max-w-header measure

## Place hero illustrations and separator

- [x] 4.2 [section:hero] Position the hero decorative assets: thought bubble above the name, lamp to the right of the support text, underline beneath the supporting text, and coffee cup to the left of the CTA. Add the torn-paper separator between hero and about.

**Files:** src/components/Hero.astro, src/components/ui/SectionDivider.astro, src/components/ui/TornPaperFilters.astro, src/assets/hero/thought-bubble.svg, src/assets/hero/lamp.svg, src/assets/hero/coffee.svg, src/assets/shared/underline.svg

**Acceptance:**

- All four hero illustrations render with correct alt text from the assets spec
- Decorations use the asset shadow token and do not overlap text at 1440px
- Torn-paper separator spans full width between hero and about sections
- Separator is only the light fiber edge (no filled paper block), generated with CSS and the shared SVG filters between 40px and 80px tall
- Decorative images are aria-hidden where they duplicate adjacent text

## Build About Me section

- [x] 5.1 [section:about-me] Implement the About Me slice with the polaroid illustration on the left, the left-pointing arrow above the heading, and the education, experience, and hackathons copy on the right.

**Files:** src/components/AboutMe.astro, src/assets/aboutme/polaroids-section.svg, src/assets/aboutme/left-arrow.svg

**Acceptance:**

- Polaroid SVG sits on the left and arrow renders top-left of the heading
- Education, experience, and hackathon text come from about-me copy in the active locale
- Section aligns to the 1440px (max-w-content) content column; below `md` only the photo is centered and the copy stays on the left gutter
- Portrait column is capped at 22rem on phones and 26rem from `sm`; at `xl` the photo owns 33rem and the copy 38rem
- Heading steps `text-lg` → `sm:text-2xl` → `lg:text-3xl` → `xl:text-4xl`, and the facts step `text-sm` → `sm:text-base` → `lg:text-lg`
- A Playwright visual snapshot covers `#about-me` on desktop, tablet, and mobile
- Images include the specified alt text

## Build Services list

- [x] 6.1 [section:services] Implement the Services slice: heading with the right-pointing arrow, and a numbered list of the four services (Websites, Design and Redesign, Maintenance and optimization, SASS) on a CSS-generated torn-paper band that becomes torn cards on phones.

**Files:** src/components/Services.astro, src/components/ui/ServiceItem.astro, src/components/ui/TornPaperFilters.astro, src/assets/services/right-arrow.svg, src/styles/global.css

**Acceptance:**

- All four services render title, description, and number from services copy for the active locale
- Band and cards use the shared `.rasgado` classes with SVG turbulence filters and a subtle grain layer, no paper images
- Separator is only the light fiber edge, without a filled paper block
- Four columns on desktop, two on tablet, and one torn card per item on mobile from the same markup
- Paper text uses the dark `paper-text` token and keeps at least 4.5:1 contrast on `paper-surface`
- Paper band is centred with 1.5rem side gutters and capped at 96rem (`max-w-192`), so it no longer bleeds to the viewport edges; the list itself stays within the 1440px (max-w-content) column
- Heading, item titles, descriptions, and number markers follow the revised type scale, including the 48px/52px marker
- A Playwright visual snapshot covers `#services` on desktop, tablet, and mobile

## Create projects data and iterate project cards

- [x] 7.1 [section:projects] Create src/static-data/projects.json following the expected structure for pt-BR and en, then build the Projects section that imports it and renders cards with a .map(). Each card shows image, title, description, tags, and per-link icons chosen by the link type via react-icons.

**Files:** src/static-data/projects.json, src/components/Projects.astro, src/components/ui/ProjectCard.astro, src/assets/projects/project-preview.png

**Acceptance:**

- projects.json matches the expected structure with id, title, description, image, tags, and links for both locales
- Projects.astro imports the JSON and renders cards with .map(); no project is hardcoded in the markup
- Each card renders its image and one icon per link selected from the link.type via react-icons
- Card grid uses the placeholder preview asset when an image is missing

## Add projects decorations and separator

- [x]  7.2 \[section:projects\] Place the mobile mockup illustration in the left corner, the assets-frame illustration in the right corner, the underline beneath the Projects title, and the torn-paper separator between projects and contact.

**Files:** src/components/Projects.astro, src/components/ui/SectionDivider.astro, src/components/ui/TornPaperFilters.astro, src/assets/projects/mockup-frame-left.svg, src/assets/projects/assets-frame-right.svg, src/assets/shared/underline.svg

**Acceptance:**

- Both corner illustrations are positioned without overlapping project cards at 1440px
- Underline sits beneath the Projects heading
- Torn-paper separator spans full width between projects and contact
- Separator reuses the CSS `.rasgado--separador` classes and the shared SVG filters
- Decorative assets carry alt text or aria-hidden as appropriate

## Build Contact section

- [x] 8.1 [section:contact-me] Implement the Contact slice with the emphasis strokes above the heading, the support text, email/phone links, GitHub and LinkedIn links, and the "Let's Talk!" CTA, with the vintage phone illustration on the right.

**Files:** src/components/ContactMe.astro, src/assets/contactme/emphasis-bright.svg, src/assets/contactme/vintage-phone.svg

**Acceptance:**

- Email uses a mailto: link and phone uses a tel: link with the exact values from the spec
- GitHub and LinkedIn render as external links with rel="noopener noreferrer"
- Vintage phone illustration renders to the right of the contact information
- All text switches with the active locale

## Build footer

- [ ] 9.1 [section:footer] Implement the footer with the CSS torn-paper background, logo, name, role, nav links mirroring the header, and the CTA button in the muted footer-icon styling.

**Files:** src/components/Footer.astro, src/components/ui/TornPaperFilters.astro, src/assets/shared/logo.svg, src/styles/global.css

**Acceptance:**

- Footer renders name, role, all five nav links, and the CTA from footer copy for the active locale
- Footer paper surface reuses the shared `.rasgado` classes and filters, with no paper image
- Footer social glyphs use the navy `surface-canvas` ink on the paper sheet
- Footer links are keyboard accessible with visible focus

## Add SEO metadata and final page assembly

- [ ] 10.1 [section:global] Wire the page-level SEO head (title, description, canonical [https://mevangelista.com](https://mevangelista.com), keywords, robots index,follow, Open Graph) and assemble all section components in order on the single route so the page matches the reference top to bottom.

**Files:** src/layouts/BaseLayout.astro, src/pages/index.astro

**Acceptance:**

- Page title, meta description, canonical, keywords, and robots tags match the spec exactly
- Sections render in order: header, hero, about-me, services, projects, contact-me, footer
- Root route / builds and serves without errors
- Single H1 exists on the page and heading order is sequential

## Responsive and accessibility pass

- [ ] 10.2 [section:global] Verify the page across mobile, tablet, and desktop with Playwright screenshots at 1440px and mobile widths, then fix layout, contrast, focus, and keyboard issues found against the Web Interface Guidelines.

**Files:** src/styles/global.css, src/components/Header.astro, src/components/Hero.astro, src/components/Projects.astro, src/components/ContactMe.astro

**Acceptance:**

- No horizontal overflow at 375px, 768px, or 1440px
- All interactive elements have visible focus states and accessible names
- Visual output matches the reference within the 0.2 tolerance at 1440px
- Every implemented section has a committed Playwright screenshot at desktop, tablet, and mobile
- No accessibility violations reported by the web-design-guidelines review