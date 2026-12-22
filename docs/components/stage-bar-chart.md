# StageBarChart

> One 100% bar per item, split into the same stages, to compare how each item divides.

```tsx
import { StageBarChart } from '@pance/react'
```

Source: [`src/components/charts.tsx`](../../src/components/charts.tsx) · Figma: `Chart / Stage bars` · Tokens: `chart.*` in [tokens.md](../tokens.md)

## When to use

- Comparing the split across items: share of time per stage for each component, share of tickets per state for each team.

## When not to use

- Comparing totals: use `BarChart` with `mode="stacked"`.
- More than about 5 stages.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string` | **required** |  |
| `subtitle` | `string` |  |  |
| `stages` | `string[]` | **required** |  |
| `rows` | `StageBarRow[]` | **required** |  |
| `format` | `ChartFormat` | `compact` |  |

## Accessibility

- Every chart has a text alternative: arrow keys move between points and read out names and values, and "View as table" shows the same data.
- Series are never told apart by colour alone: markers, patterns and labels repeat the meaning.
- Colours follow dark mode through `color.dataviz.series.1…8`.
- Left and right arrows move between stages and up and down between rows, reading the share and the value; each stage has a pattern as well as a colour.

## Related

[`BarChart`](bar-chart.md) · [`SankeyChart`](sankey-chart.md)

## Example

```tsx
<StageBarChart title="Where the time goes" stages={['Design', 'Code', 'Docs']} rows={[{ label: 'Button', values: [6, 10, 4] }, { label: 'Data table', values: [14, 30, 10] }]} />
```
