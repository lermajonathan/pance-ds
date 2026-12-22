# RadarChart

> A few series compared over the same 3 to 8 measures, on one scale.

```tsx
import { RadarChart } from '@pance/react'
```

Source: [`src/components/charts.tsx`](../../src/components/charts.tsx) · Figma: `Chart / Radar` · Tokens: `chart.*` in [tokens.md](../tokens.md)

## When to use

- Profiles over the same measures, such as a score per area, with up to 3 series.

## When not to use

- Measures with different scales, or when exact values matter: use `BarChart` with grouped bars.
- More than 3 series or more than 8 axes: it warns in development (DDR-DS-039).

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string` | **required** |  |
| `subtitle` | `string` |  |  |
| `axes` | `string[]` | **required** |  |
| `series` | `RadarSeries[]` | **required** |  |
| `max` | `number` |  |  |
| `size` | `number` | `320` |  |
| `format` | `ChartFormat` | `compact` |  |

## Accessibility

- Every chart has a text alternative: arrow keys move between points and read out names and values, and "View as table" shows the same data.
- Series are never told apart by colour alone: markers, patterns and labels repeat the meaning.
- Colours follow dark mode through `color.dataviz.series.1…8`.
- Left and right arrows move between axes, up and down between series; the second and third series are dashed and use other marker shapes.

## Related

[`BarChart`](bar-chart.md) · [`LineChart`](line-chart.md)

## Example

```tsx
<RadarChart title="System maturity" max={100} axes={['Docs', 'Tokens', 'Tests']} series={[{ name: 'Now', values: [70, 80, 60] }, { name: 'Goal', values: [90, 90, 85] }]} />
```
