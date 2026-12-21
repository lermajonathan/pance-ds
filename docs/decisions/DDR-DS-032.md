# DDR-DS-032: High-contrast mode in light and dark

- **Status:** Proposed
- **Date:** 2026-12-21
- **Owner:** Design (Jonathan Lerma)

## Context

Pance has one theme in light and dark that meets WCAG 2.2 AA (text 4.5:1, controls 3:1). People with low vision often ask their system for more contrast (macOS "Increase contrast", Windows contrast themes, `prefers-contrast: more`). Pance ignores that request today. Primer, Fluent 2, Atlassian, Material 3 and PatternFly ship a high-contrast theme; PatternFly's targets are 7:1 for text and 4.5:1 for icons and borders, and a choice made in the page wins over the system preference.

## Decision

1. **Two new modes in the semantic layer:** `high-contrast` and `high-contrast-dark`, written as `$extensions.pance.modes` next to `dark`. A token with no `high-contrast-dark` value keeps its `dark` value.
2. **Targets:** text 7:1 (WCAG 1.4.6), controls, focus and data marks 4.5:1. `tests/contrast.mjs` checks every pair in both modes and blocks.
3. **One rule for the fills:** step 800 in light, step 300 in dark with `slate-950` text on it. Intent text uses step 900 in light, so it also reads on the soft fills. Page, surface and sunken backgrounds are white in light and `slate-950` in dark.
4. **Data colours:** two new primitive sets, `color.viz.categorical-hc` and `color.viz.categorical-hc-dark`, keep each slot's OKLCH hue and chroma and move only its lightness until it reaches 4.5:1 on white or on `slate-950`.
5. **Gradients are flattened** to the surface-to-page base in high contrast; the glows are decoration and lowered the contrast of the text over them.
6. **How it turns on:** `data-contrast="more"` on the root turns it on and `data-contrast="normal"` turns it off. With neither, the system's `prefers-contrast: more` decides. `ThemeToggle showContrast` offers the choice as a More contrast switch: until it is used, contrast follows the system; on sets `more`, off sets `normal`. `ThemeProvider` remembers it under `pance-contrast` and `themeInitScript()` restores it before the first paint.
7. **Borders (option B, chosen by Jonathan on 21 Dec 2026):** in high contrast, surfaces and buttons get a 2 px border at 10:1 or more, drawn without changing the size of the component. Done as an inset outline (`outline: 2px solid border.strong; outline-offset: -2px`) on every element with `data-pance-edge`: `Card`, `Panel`, `Modal`, `Drawer`, `Popover`, `DropdownMenu`, and `Button` when filled or outlined. Text and link buttons have no surface and get none.

## Tests (written first)

- `tests/contrast.mjs`: the high-contrast modes, 7:1 and 4.5:1 (red before: 95 failing pairs in light, 53 in dark).
- `tests/high-contrast.mjs`: the generated stylesheet has the four rules (by attribute and by system preference, in light and dark).
- `tests/contrast-page.mjs`: the Contrast page under Foundations lists every pair with its ratio in the four modes, reads them from the same module as `tests/contrast.mjs` (`src/site/contrast-pairs.ts`), and is registered and translated.
- `tests/high-contrast.mjs` also checks the edge rules in `components.css`, which components carry `data-pance-edge`, and that `border.strong` is 10:1 or more on the page and on surfaces in both high-contrast modes.
- `tests/high-contrast-edges.mjs` (browser, CI): in light and dark, every edged surface and button draws no edge without high contrast, draws a 2 px inset edge at 10:1 with it, and keeps the same size.
- `tests/packages.mjs`: the switch is named by its visible text and `themeInitScript()` restores the choice. `tests/keyboard.mjs` (browser, CI): Space turns it on and off, the attribute follows, and the choice survives a reload.
- Figma: the Semantic collection has the two modes (High contrast, High contrast dark), aliased to primitives, and the Primitives collection has the 16 high-contrast chart colours.

## Consequences

Minor release, additive: nothing changes for anyone who does not ask for more contrast. Two primitive sets and about 200 mode values are added. The Figma variables collection needs two more modes.
