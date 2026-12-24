# DDR-DS-040: Page templates, page layout and layout primitives

- **Status:** Proposed
- **Date:** 2026-12-24
- **Owner:** Design (Jonathan Lerma)

## Context

Block 4 of the plan that came out of the State of Design Systems 2026 audit adds page templates in code. Figma already has 14 page patterns, but the library had no template and no piece to build a whole page with: no layout with landmarks, no page header, no stack, heading, list or icon component (the audit counted List in 18 systems, Icon in 17, Heading in 14 and Stack in 10). Jonathan chose, on 24 Dec 2026, every option suggested for this block, and approved the sketches once they were checked as drawn.

## Decision

1. **Templates are recipes, built from exported pieces.** The library exports the layout pieces (`PageLayout`, `PageHeader`) and four primitives (`Stack`, `Heading`, `List` with `ListItem`, `Icon`). The templates are not components: each is a file that imports only from `@pance/react`, shown on the docs site and in `llms-full.txt` to copy and change. A template component would freeze a layout that every product changes, and every design change would break the apps that use it.
2. **Six templates first:** dashboard, list with filters (with its empty, loading and error states), detail or profile, settings, create form and sign in. The other 8 Figma patterns come later.
3. **`Heading` sets the level apart from the size.** `level` is the tag (h1 to h6) that screen readers list; `size` (display, h1 to h4) is the look, and defaults to the size of the level. The outline can then be fixed without changing the design.
4. **`PageLayout` has four regions, each its own landmark:** `header` (banner), `main`, an optional `pane` in an `aside` that needs a `paneLabel`, and `footer` (contentinfo). On wide screens the pane sits beside the main content, on narrow screens below it, and it always follows it in the source. It starts with a `SkipLink` to `main`. It has no navigation sidebar: an app keeps its own `NavMenu` around it. The regions are props (`header`, `pane`, `footer`, children for main), so the landmarks and their order cannot be put together wrong.
5. **Docs site:** a new Templates group with one page per template: the template running in a frame at its own address (`/:lang/preview/:id`), so its landmarks and h1 are those of a real page and not nested in the docs page; its code to copy, which is the recipe file itself; and the pieces it uses. The list template shows its four states.
6. **Figma:** the six matching patterns are rebuilt from component instances as "Template — …" frames equal to the code, in place of Streams dashboard, Filtered results, Profile, Settings, Create stream (form) and Sign in; the other eight patterns stay. Heading, Icon, Page header and Page layout get pages of their own. Stack and List get no component, because in Figma they are auto layout and text with bullets.

`DataTable` gets `headingLevel` (default 3, as before), so a table right under the page title can be an h2, as `Accordion` and `EmptyState` already allow.

## Tests (written first)

- `tests/page-structure.mjs` (`pnpm test:structure`, in CI after the edge test): every template preview, at desktop and mobile widths, has one top-level `main`, at most one banner and one contentinfo, a name on every complementary landmark and on repeated landmarks of a kind, one h1 that comes first and no skipped heading levels; every template docs page has a titled preview frame and recipe code that imports from `@pance/react` and uses `PageLayout`.
- `tests/packages.mjs`: the server render of `Stack`, `Heading` (level and size), `List`, `Icon` (decorative and labelled), `PageHeader` and `PageLayout` (landmarks, the named pane after main).
- `tests/axe.mjs` covers the template pages and the previews; `tests/llms.mjs` checks that every recipe is in `llms.txt` and its current code in `llms-full.txt`.

## Consequences

Seven exported components and one new `DataTable` prop, with no new tokens or strings. The recipes use Tailwind classes for their own layout, as the docs examples do. On the docs site, `@pance/react` points at the library source (Vite and TypeScript paths) so the recipe code pastes as it is. The new pages need `[visual-change]`. Out of scope: the other 8 templates, a collapsible navigation sidebar, and template components.
