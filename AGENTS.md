# Landing Page Engine Rules

## Output format

- When asked for JSON, return ONLY valid JSON. No prose, no markdown fences.
- When a JSON schema or example is provided, follow it exactly.
- Do NOT invent new shapes (e.g. DOM trees with "type" / "children").
  Use only the fields specified in the schema/example.

## Code style

- Use Astro (.astro) for static content; React (.tsx) only for interactive islands.
- Use Tailwind classes only. Never `<style>` tags or `style=""` attributes.
- Use `react-icons` for all interface icons.

## Copy and i18n

- `page-spec.json` is the only source of visible copy. Never hardcode, duplicate, or re-type user-facing strings in components, layouts, section modules, or tests.
- Section copy modules live in `src/i18n/sections/<section>.ts` and read the spec through `copyFromSpec` from `src/i18n/page-spec.ts`.
- Keep shared i18n infrastructure at the root of `src/i18n/` (`index.ts`, `locale.ts`, `store.ts`, `localized.ts`, `page-spec.ts`). Do not create per-locale files (`en.ts`, `pt.ts`) or a parallel copy registry.
- Tests in `tests/project/` derive expected copy from `tests/utils/copy.ts` or `page-spec.json`, never from literal strings.
- If a needed string is missing from the spec, report it instead of inventing copy. Changing a text is a `page-spec.json`-only edit.

## Task planning

- Group tasks by vertical slice (hero, social proof, FAQ, form), not by layer.
- Each task must be small enough to produce one reviewable PR.

## Visual regression

- Every new section must ship a Playwright visual snapshot in `tests/project/visual/<section>.spec.ts`, tagged `@visual`, covering desktop, tablet, and mobile.
- The snapshot is part of the section's acceptance criteria; update the committed images when the section UI changes.
- Capture against the production preview, never the Astro dev server.

## CRITICAL: Load `mastra` skill first

Load the `mastra` skill BEFORE any Mastra work. Never rely on cached knowledge — APIs change between versions.

## Rules

- Register all agents, tools, workflows, and scorers in `src/mastra/index.ts`
- Use the `dev` and `build` scripts from `package.json` instead of running `mastra dev` / `mastra build` directly

## Resources

- [Mastra Documentation](https://mastra.ai/llms.txt)
- [Skills Discovery](https://mastra.ai/.well-known/skills/index.json)
