# DDR-DS-039: Funnel, radar, Sankey and stage bar charts

- **Status:** Proposed
- **Date:** 2026-12-22
- **Owner:** Design (Jonathan Lerma)

## Context

Block 3 of the plan that came out of the State of Design Systems 2026 audit adds the four charts left on the 2 November roadmap: funnel, radar, Sankey and stage bars. Pance draws its charts by hand in SVG, with no chart library, and every chart shares one frame: title, legend, a summary, "View as table", arrow keys with a spoken readout, and markers and patterns so series are not told apart by colour alone. Jonathan chose, on 22 Dec 2026, every option suggested for this block: one set of decisions, one page of sketches and one pull request, which also sets DDR-DS-032 to 038 to Accepted.

## Decision

1. **`FunnelChart`** draws centred bars joined by light bands, as Atlassian recommends, not a tapered triangle, whose sloped edges make early losses look bigger. Each stage writes its value, its share of the first stage and its share of the stage before. Up and down arrows move between stages.
2. **`RadarChart`** is included with limits: 3 to 8 axes on one scale and at most 3 series. Outside them it warns in development builds, and the guidance points to grouped bars when exact values matter. The second and third series are dashed and use other marker shapes. Left and right move between axes, up and down between series.
3. **`SankeyChart`** has its own layout, with no new dependency: flows go left to right, a node's column is its longest path from a source, node heights share one scale, and links leave and arrive stacked in order. A cycle cannot be laid out, so it warns in development builds and draws no plot; the table still lists every flow.
4. **`StageBarChart`** draws one 100% bar per item, split into the same stages, with whole percentages that always add up to 100. Each stage has a colour and a pattern.
5. **Sankey keyboard:** arrows move between nodes by column, and the readout says what comes in and what goes out of the node. The exact flows are in the table.

## Tests (written first)

- `tests/chart-logic.mjs` (`pnpm test:chartlogic`): funnel shares, radar points and limits, stage shares that add up to 100, cycles and the Sankey layout.
- `tests/keyboard.mjs`: on the Data viz page, each chart is a `figure` with `data-pance-chart`, and its arrow keys move and read out as described above; the funnel and Sankey tables have the expected columns and rows.
- `tests/packages.mjs`: the server render and summaries of the four charts.

## Consequences

Four exported charts, a pure `chart-logic` module and a dev-only `warnDev` helper, with no new tokens. New strings in `PanceProvider` labels: `ofFirst`, `ofPrevious`, `flowIn`, `flowOut`, `flowFrom` and `flowTo`. The Data viz page gains four sections, so the visual test needs `[visual-change]`. Out of scope: Sankey with cycles or top to bottom, dragging nodes, and animated flows.
