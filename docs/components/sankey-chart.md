# SankeyChart

> How a total splits and moves between stages, from left to right, with flows as thick as their value.

```tsx
import { SankeyChart } from '@pance/react'
```

Source: [`src/components/charts.tsx`](../../src/components/charts.tsx) · Figma: `Chart / Sankey` · Tokens: `chart.*` in [tokens.md](../tokens.md)

## When to use

- Where a total comes from and where it goes, over a few columns: channels to sign-up to outcome.

## When not to use

- Flows that come back to a node they left (cycles): they cannot be drawn left to right, and it warns in development.
- One step only: use `BarChart` or `DonutChart`.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string` | **required** |  |
| `subtitle` | `string` |  |  |
| `nodes` | `SankeyNode[]` | **required** |  |
| `links` | `SankeyLink[]` | **required** |  |
| `height` | `number` | `320` |  |
| `format` | `ChartFormat` | `compact` |  |

## Accessibility

- Every chart has a text alternative: arrow keys move between points and read out names and values, and "View as table" shows the same data.
- Series are never told apart by colour alone: markers, patterns and labels repeat the meaning.
- Colours follow dark mode through `color.dataviz.series.1…8`.
- Arrow keys move between nodes by column and read what comes in and goes out; "View as table" lists every flow with its two ends.

## Related

[`FunnelChart`](funnel-chart.md) · [`StageBarChart`](stage-bar-chart.md)

## Example

```tsx
<SankeyChart title="How visitors pay" nodes={[{ id: 'ads', label: 'Ads' }, { id: 'trial', label: 'Trial' }, { id: 'paid', label: 'Pay' }]} links={[{ source: 'ads', target: 'trial', value: 2300 }, { source: 'trial', target: 'paid', value: 900 }]} />
```
