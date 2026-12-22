# RangeSlider

> Deprecated: use `Slider`. It is the same control, with `onValueChange` in place of `onChange`, and it is removed in the next major version (DDR-DS-037).

```tsx
import { RangeSlider } from '@pance/react'
```

Source: [`src/components/forms.tsx`](../../src/components/forms.tsx) · Figma: `Slider` · Tokens: `range-slider.*` in [tokens.md](../tokens.md)

## When to use

- Existing code only, until you move to `Slider`.

## When not to use

- New code: use `Slider`.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `number` | **required** |  |
| `onChange` | `(v: number) => void` | **required** |  |
| `min` | `number` | `0` |  |
| `max` | `number` | `100` |  |
| `step` | `number` | `1` |  |
| `severity` | `"primary" \| "success" \| "warning" \| "danger"` | `'primary'` |  |
| `label` | `string` |  | Accessible name when the slider is not inside a Field. |
| `valueText` | `string` |  | Human-readable value, e.g. "40 %" or "3 replicas" (aria-valuetext). |
| `disabled` | `boolean` |  |  |

## Accessibility

- Renders a `Slider`, so it has the same keyboard and screen reader behaviour.

## Content

- Move with search and replace: `<RangeSlider value={v} onChange={setV}` becomes `<Slider value={v} onValueChange={setV}`.

## Related

[`Slider`](slider.md)

## Example

```tsx
<RangeSlider label="Alert threshold" value={t} onChange={setT} min={0} max={100} valueText={`${t} percent`} />
```
