# Tasks for add-mariana-evangelista-landing

## Configure Tailwind theme, fonts, and global layout

- [ ] 1.1 [section:global] Set up Tailwind with the PageSpec design tokens (navy canvas, gold action, pale blue content, muted technology blue, pill radius, 8-96px spacing scale, asset shadow) and load BBH Bartle, Delicious Handrawn, Josefin Sans, Roboto, and Roboto Mono. Add a BaseLayout with the centered 1116px content column and generous 162px gutters on the navy canvas, plus base typography and focus-visible styles.

**Files:** tailwind.config.mjs, src/styles/global.css, src/layouts/BaseLayout.astro, package.json

**Acceptance:**
- All colors, fonts, radii, spacing, and shadows from brand.tokens are exposed as Tailwind theme values
- Fonts render with correct families: display, handwritten, body, ui, mono
- BaseLayout applies the navy canvas and 1116px centered content width with 162px gutters at 1440px
- No <style> tags or inline style attributes are used
- Global focus-visible ring is visible and consistent

## Add bilingual copy data and language switching

- [ ] 1.2 [section:global] Create a typed translation source for all sections using the pt-BR and en copy from the PageSpec, plus the language-switch behavior: an accessible toggle (#language-toggle) in the header that swaps all page copy without a reload, persists the choice, and sets the html lang attribute.

**Files:** src/i18n/translations.ts, src/i18n/language.ts, src/components/ui/LanguageToggle.tsx, src/layouts/BaseLayout.astro

**Acceptance:**
- All section copy from the PageSpec exists for both pt-BR and en
- Clicking #language-toggle switches every section's text without a page reload
- The toggle has an aria-label describing the action and a visible focus state
- document.documentElement.lang updates to the selected language
- Selected language persists across reloads and defaults sensibly

## Assemble the page and add SEO metadata

- [ ] 1.3 [section:global] Compose the single route / from the section components in order, and wire the SEO block: title, description, canonical, keywords, robots index,follow, Open Graph/Twitter basics, and lang-aware metadata.

**Files:** src/pages/index.astro, src/layouts/BaseLayout.astro, astro.config.mjs

**Acceptance:**
- The / route renders header, hero, about-me, services, projects, contact-me, and footer in PageSpec order
- Title, description, canonical (https://mevangelista.com), keywords, and robots index,follow are present in the built HTML
- Exactly one h1 exists on the page
- Build completes with the project's build script

## Build the Header navigation bar

- [ ] 2.1 [section:header] Implement the header at 1440x90 with the ME anagram logo, desktop navigation links (Home, About Me, Services, Projects, Contact Me), the language toggle, and the gold pill CTA. Match the editorial styling with the pale blue content color on the navy canvas.

**Files:** src/components/sections/Header.astro, src/components/ui/Logo.astro, src/components/ui/Button.astro

**Acceptance:**
- Header renders the logo, all five nav links, language toggle, and CTA from the en/pt-BR copy
- Nav links anchor to the matching sections and use placeholder-safe hrefs
- CTA uses the gold action token with hover and pressed tokens
- Only react-icons and Tailwind classes are used for interface icons and styling

## Implement the full-screen mobile menu

- [ ] 2.2 [section:header] Add the hamburger button (#mobile-menu-button) and a full-screen mobile menu containing the nav links and CTA. The header stays visible with the logo at the far left and the language switcher next to the hamburger. Wire aria-expanded, keyboard navigation, Escape-to-close, and focus return.

**Files:** src/components/ui/MobileMenu.tsx, src/components/sections/Header.astro

**Acceptance:**
- Clicking #mobile-menu-button reveals the menu and sets aria-expanded="true"
- Menu covers the full screen without obscuring the header
- In the header, the logo sits far left with the language switcher beside the hamburger
- Menu is fully keyboard navigable, traps focus, and closes on Escape
- Menu contains the navigation links and the CTA button

## Implement the Hero section content and layout

- [ ] 3.1 [section:hero] Build the hero with the thought-bubble illustration, name, role, subtitle, support text with underline, and the primary CTA plus 'See my work' link. Lay out the name as the single h1 and the supporting copy in the editorial hierarchy defined by the PageSpec.

**Files:** src/components/sections/Hero.astro, src/assets/hero/thought-bubble.svg, src/assets/shared/underline.svg

**Acceptance:**
- Hero shows the thought bubble, name, role, subtitle, support text, CTA, and secondary link from the copy
- Name is the page h1 and no other h1 exists
- Images use the provided assets with the specified alt text
- CTA is a pill using the gold action token

## Add hero illustrations and CTA interaction states

- [ ] 3.2 [section:hero] Position the lamp illustration to the right of the support text, the underline beneath it, and the coffee cup to the left of the CTA. Implement #hero-cta hover to #D4A84A with a 2px focus ring at 3px offset.

**Files:** src/components/sections/Hero.astro, src/components/ui/Button.astro, src/assets/hero/lamp.svg, src/assets/hero/coffee.svg, src/assets/shared/underline.svg

**Acceptance:**
- Lamp, underline, and coffee illustrations are positioned as specified relative to their text and CTA
- Hovering #hero-cta changes the background to #D4A84A
- Focus on #hero-cta shows a 2px ring with a 3px offset
- Illustrations are hidden or repositioned gracefully on small viewports

## Build the About Me section

- [ ] 4.1 [section:about-me] Implement the about section with the Polaroid illustration on the left, the left-pointing arrow near the heading, and the heading plus education, experience, and hackathon copy. Add the torn-paper separator between hero and about.

**Files:** src/components/sections/AboutMe.astro, src/assets/aboutme/polaroids-section.svg, src/assets/aboutme/left-arrow.svg, src/assets/shared/partition.png

**Acceptance:**
- About section renders the heading and all three copy blocks in both languages
- Polaroids illustration appears on the left and the arrow to the top-left of the heading
- Torn-paper separator renders between hero and about without horizontal overflow
- Section is responsive with the illustration reflowing below the text on mobile

## Build the Services list with paper background

- [ ] 5.1 [section:services] Implement the services section using the right-pointing arrow beside the heading and the four numbered service items rendered from copy with the realistic paper background. Use the numbered markers 1-4 and keep the list semantics correct.

**Files:** src/components/sections/Services.astro, src/assets/services/right-arrow.svg, src/assets/services/realistic-paper-bg-services.png

**Acceptance:**
- All four service titles, descriptions, and numbers render from the copy data
- Right arrow is positioned to the right of the Services heading
- Paper background is applied behind the service list
- List uses semantic markup (ol or dl) and stacks cleanly on mobile

## Create the projects data file

- [ ] 6.1 [section:projects] Create src/static-data/projects.json with pt-BR and en arrays following the expected structure (id, title, description, image, tags, links with type and url). Include a placeholder project using the placeholder preview image so the section is renderable.

**Files:** src/static-data/projects.json, src/assets/projects/project-preview.png

**Acceptance:**
- projects.json contains both pt-BR and en arrays with the exact expected field shape
- Each entry has id, title, description, image, tags, and links
- Each link has a type and url
- JSON parses without errors and references existing image paths

## Render the Projects grid from the JSON data

- [ ] 6.2 [section:projects] Implement the Projects section with the heading, underline, and the left mockup and right assets illustrations. Import projects.json and render cards with .map(), including the image, title, description, tags, and link icons chosen by link type via react-icons. No hardcoded projects.

**Files:** src/components/sections/Projects.astro, src/components/ui/ProjectCard.astro, src/static-data/projects.json, src/assets/projects/mockup-frame-left.svg, src/assets/projects/assets-frame-right.svg, src/assets/shared/underline.svg

**Acceptance:**
- Projects are rendered from an imported JSON file using .map(), with no hardcoded project markup
- Each card shows image, title, description, tags, and one icon per link type
- Icons are resolved from the link type via react-icons
- Underline sits beneath the Projects heading and the two corner illustrations are placed
- Cards reflow to a single column on mobile

## Build the Contact section

- [ ] 7.1 [section:contact-me] Implement the contact section with the emphasis strokes above the heading, the heading and support text, the email, phone, GitHub, and LinkedIn links, the CTA, and the vintage phone illustration to the right of the contact details. Add the projects-to-contact torn-paper separator.

**Files:** src/components/sections/Contact.astro, src/assets/contactme/emphasis-bright.svg, src/assets/contactme/vintage-phone.svg, src/assets/shared/partition.png

**Acceptance:**
- Heading, support text, email, phone, GitHub, and LinkedIn render from the copy
- Email and phone use correct mailto: and tel: links
- Emphasis illustration appears top-left of the heading and the phone illustration to the right of the details
- Torn-paper separator renders between projects and contact

## Build the Footer

- [ ] 8.1 [section:footer] Implement the footer with the paper background, name, role, navigation links, CTA, and footer icon utility color styling. Keep the layout compact per the 1440x288 reference and ensure it mirrors the header's information architecture.

**Files:** src/components/sections/Footer.astro, src/assets/footer/realistic-paper-bg-footer.png, src/assets/shared/logo.svg

**Acceptance:**
- Footer shows name, role, the five nav links, and the CTA in both languages
- Paper background image is applied behind the footer content
- Footer icons use the utility-footer-icon token
- Layout matches the compact 288px reference height and stacks cleanly on mobile
