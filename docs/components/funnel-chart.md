# FunnelChart

> How a starting group drops out across ordered stages, with each stage's share of the start and of the stage before.

```tsx
import { FunnelChart } from '@pance/react'
```

Source: [`src/components/charts.tsx`](../../src/components/charts.tsx) · Figma: `Chart / Funnel` · Tokens: `chart.*` in [tokens.md](../tokens.md)

## When to use

- Three stages or more, in order, where each stage is part of the one before: sign-up, trial, payment.

## When not to use

- Two stages: one ratio reads better as a `Meter` or a stacked bar.
- Stages that are not part of each other: use `BarChart`.
- A tapered triangle shape: sloped edges make early losses look bigger, so Pance draws centred bars joined by bands (DDR-DS-039).

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string` | **required** |  |
| `subtitle` | `string` |  |  |
| `stages` | `FunnelStage[]` | **required** |  |
| `format` | `ChartFormat` | `compact` |  |

## Accessibility

- Every chart has a text alternative: arrow keys move between points and read out names and values, and "View as table" shows the same data.
- Series are never told apart by colour alone: markers, patterns and labels repeat the meaning.
- Colours follow dark mode through `color.dataviz.series.1…8`.
- Up and down arrows move between stages and read the value and both shares; the shares are also written next to each bar.

## Related

[`BarChart`](bar-chart.md) · [`SankeyChart`](sankey-chart.md) · [`Meter`](meter.md)

## Example

```tsx
<FunnelChart title="Trial conversion" stages={[{ label: 'Visits', value: 12400 }, { label: 'Sign-ups', value: 4960 }, { label: 'Paid', value: 890 }]} />
```
