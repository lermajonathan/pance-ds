# DDR-DS-033: Forced colours keep focus and state visible

- **Status:** Proposed
- **Date:** 2026-12-21
- **Owner:** Design (Jonathan Lerma)

## Context

In forced colours (Windows contrast themes, `forced-colors: active`) the browser replaces author colours with the user's system colours and drops backgrounds and box-shadows. Pance draws its focus ring as a box-shadow with `outline: none`, so focus disappears. The switch is drawn only with backgrounds, so it disappears entirely, and a checked checkbox or radio is told apart only by its fill. The State of Design Systems 2026 audit found rules for forced colours in 24 of the 40 systems (GOV.UK, Primer, Carbon, Fluent 2, Atlassian and others); Pance had none.

## Decision

1. **Focus:** `.pance-focus` keeps its ring and adds a 2 px transparent outline with a 2 px offset, the technique GOV.UK uses: it paints nothing in normal colours and turns into a system colour in forced colours. Under `forced-colors: active` every `:focus-visible` element gets a 2 px `Highlight` outline, which also covers inner inputs that set `outline-none`.
2. **Switch:** an inset 1 px edge in `ButtonText`; the thumb keeps a system colour of its own (`forced-color-adjust: none`). On, the track takes `Highlight` and the thumb `HighlightText`.
3. **Checkbox and radio:** checked and mixed checkboxes are filled with `Highlight`, with the mark in `HighlightText`. Radio and radio card dots carry `data-pance-mark` and keep `Highlight`.
4. **Disabled** controls use `GrayText` for their edge.
5. **Charts** keep their series colours inside the plot (`data-pance-plot`, on the chart surface where the plot is a whole area), and titles, legend text and other text outside the plot follow the system (chosen by Jonathan on 21 Dec 2026). Legend swatches keep their colour. **Meters and progress bars** keep their track and fill.

## Tests (written first)

- `tests/forced-colors.mjs` (Playwright with `forcedColors: 'active'`): tabs through six docs pages and fails when a focused control draws no outline, when a switch has no edge or thumb colour, when a checked checkbox or radio keeps no colour of its own, or when a chart plot, a ranked or diverging bar, a meter or a progress bar loses its colours. It runs in CI after axe.
- `tests/focus-appearance.mjs`: tabs through the same pages in light, dark, high contrast and forced colours, takes a picture of each control focused and unfocused, and fails when the pixels that change by 3:1 or more cover less than most of a 1 px line around the control. It checks what is drawn, so a ring in a colour too close to the page or a ring clipped by its container fails too. It runs in CI after the forced-colours test.

## Consequences

Patch-level visual change: none in normal colours (the outline is transparent). In forced colours, focus, switches and checked controls become visible. All CSS sits in one `@media (forced-colors: active)` block in `components.css`.
