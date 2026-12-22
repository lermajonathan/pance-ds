# Slider

> One value in an interval, picked by dragging or with the arrow keys: a threshold, a volume, a number of replicas.

```tsx
import { Slider } from '@pance/react'
```

Source: [`src/components/forms.tsx`](../../src/components/forms.tsx) · Figma: `Slider` · Tokens: `range-slider.*` in [tokens.md](../tokens.md)

## When to use

- Approximate values where seeing the position helps more than typing: volume, thresholds, capacity.
- A few fixed steps that read as a scale: pass them as `marks`.

## When not to use

- Exact values or wide ranges where every unit matters: use `NumberField`, or pair the slider with one.
- Two ends of a range: not supported yet.
- A handful of named choices: use `SegmentedControl` or `RadioGroup`.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `number` |  | The value, when you control it. Leave it out and use `defaultValue` to let the slider keep it. |
| `defaultValue` | `number` |  |  |
| `onValueChange` | `((value: number) => void)` |  | Called with the new number as the person moves the handle. |
| `min` | `number` | `0` |  |
| `max` | `number` | `100` |  |
| `step` | `number` | `1` |  |
| `severity` | `"primary" \| "success" \| "warning" \| "danger"` | `'primary'` |  |
| `label` | `string` |  | Accessible name when the slider is not inside a Field. |
| `valueText` | `string \| ((value: number) => string)` |  | The value as it is read out, e.g. "40 percent" (aria-valuetext). Defaults to `format(value)`. |
| `format` | `((value: number) => string)` |  | Text for the visible value, the limits and marks without a label, e.g. `(v) => v + ' %'`. |
| `showValue` | `boolean` | `false` | Shows the value at the end of the track. |
| `showLimits` | `boolean` | `false` | Shows `min` and `max` under the track. |
| `marks` | `SliderMark[]` |  | Marks under the track: numbers, or `{ value, label }`. |
| `disabled` | `boolean` |  |  |
| `name` | `string` |  |  |
| `id` | `string` |  |  |

## Accessibility

- A native `<input type="range">`: the browser gives it the slider role, ← → ↑ ↓ by `step`, Page Up and Page Down by larger steps, and Home and End to the limits, following the reading direction.
- Named by its `Field` or by `label`. `valueText` (or `format`) gives the spoken value, such as "40 percent", and the visible value shows the same text.
- The visible value, the limits and the marks are hidden from screen readers, because the value already says it.
- In high contrast the track gets its 2 px edge; in forced colours the fill and the handle take system colours.

## Content

- Name what the number measures in the label, and put the unit in `format`: "Replicas", `(v) => v + " replicas"`.

## Related

[`NumberField`](number-field.md) · [`Field`](field.md) · [`Meter`](meter.md)

## Example

```tsx
<Field label="Replicas"><Slider min={1} max={5} value={t} onValueChange={setT} format={(v) => v + ' replicas'} marks={[1, 2, 3, 4, 5]} showValue /></Field>
```
