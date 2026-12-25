# DDR-DS-041: Density and brand themes as token modes

- **Status:** Proposed
- **Date:** 2026-12-25
- **Owner:** Design (Jonathan Lerma)

## Context

Block 5 of the plan that came out of the State of Design Systems 2026 audit adds token modes beyond colour. Pance had four colour modes (light, dark and the two high-contrast modes, DDR-DS-032) and a `density` prop on `DataTable`, but no density for the rest of the library and a single brand colour wired straight into 58 semantic tokens. In the audit, 7 of the 40 systems have density (Salt, Cloudscape, Clarity, Spectrum, Ant Design, Lightning, Radix Themes) and 16 have several brands or themes (Primer, Fluent 2, PatternFly, Nord, Salt among them). Jonathan chose, on 25 Dec 2026, every option suggested for this block, and approved the sketches.

## Decision

1. **Density is a token mode, `data-density`.** It works like dark and high contrast: CSS only, no React needed, and a mode in Figma. Each density token carries `compact` and `comfortable` values in `$extensions.pance.modes`.
2. **Three levels with the names `DataTable` already used:** `compact`, `default` and `comfortable`. Heights, padding and gaps change; text sizes do not, as in Cloudscape. Compact never takes a control height under 24px (WCAG 2.5.8). The tokens that change: button and input heights (sm, md, lg) and their md horizontal padding, segmented control heights, modal, panel and metric card padding, the label gap in `Field` and a new `data-table.cell-padding-y`.
3. **On `<html>` or on any element.** A custom property that uses `var()` is worked out on the element that declares it, so each density block also repeats every token that depends on a density token; a section with `data-density` then gets its own values. `[data-density='default']` exists too, to put a section back to default inside a compact page. `DataTable` without a `density` prop follows the mode; the prop still fixes one table. `ThemeProvider` holds the choice (`defaultDensity`, `density`, `setDensity`), remembers it under `pance-density` and sets the attribute on `<html>`; `themeInitScript` sets it before the first paint.
4. **A brand theme swaps the brand colour ramp, `data-brand`.** A new semantic ramp, `color.brand.50` to `950`, points at aqua by default, and every brand colour in the semantic tier now goes through it. Each step names its value for each extra brand in `$extensions.pance.brands`; the build writes one `:root[data-brand='…']` block per brand. Primary buttons, links, focus rings, the active menu item and soft fills follow it. Success, warning, danger, info, help, the data palettes, radius and type stay the same. A brand applies to the whole page, so it lives on `<html>`. `ThemeProvider` holds it as it holds density (`defaultBrand`, `brand`, `setBrand`, `pance-brand`).
5. **One extra brand: indigo.** It is a new 11-step primitive ramp. Every step has the same luminance as the aqua step, so the same step map passes every contrast pair in every mode. Tailwind's indigo was tried first and failed six pairs in dark mode (the solid fill on dark surfaces and the soft hover); matching luminance is the rule for any brand added later.
6. **Figma:** two new collections, Brand (modes Aqua and Indigo) and Density (modes Compact, Default and Comfortable). The Semantic brand colours alias the Brand collection, and the component size variables alias the Density collection, so a frame can mix any brand, colour mode and density without new modes in Semantic.

The docs site gets a "Density and brand" page under Foundations (EN/ES), with the live controls, a section that stays compact, the table of values read from the tokens, and a guide to add a brand; the header gets a View button with the same controls.

## Tests (written first)

- `tests/token-modes.mjs` (`pnpm test:modes`, in CI after the structure test): the brand ramp and its brand entries, the indigo ramp, no token pointing at aqua except through `color.brand`, compact ≤ default ≤ comfortable for every density token, no compact control height under 24px, the CSS blocks; and on the docs page, button, input and row sizes for each level on `<html>` and in a nested compact section, nothing you can press under 24px tall in compact, the primary button turning indigo, and the page's controls setting and remembering both choices.
- `tests/contrast.mjs` now runs every pair for every brand in all four colour modes.

## Consequences

The default output is unchanged: with no attribute, every token has the value it had. Brand-coloured Tailwind utilities (`brand-*`) follow the brand. Panel, Modal, MetricCard, Field and SegmentedControl read their padding, gaps and heights from tokens now. Out of scope: full themes with their own radius or type, a ramp generator from one colour, and density for components that do not have size tokens yet.
