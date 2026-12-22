# Label

> The label that `Field` draws, for a control laid out on its own, with the same required and optional marks.

```tsx
import { Label } from '@pance/react'
```

Source: [`src/components/forms.tsx`](../../src/components/forms.tsx) · Figma: `Label`

## When to use

- A control placed apart from its label, such as a switch at the end of a row.
- Custom controls named through `aria-labelledby`.

## When not to use

- A label above a field: use `Field`, which also wires the hint and the error.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` | `ReactNode` | **required** |  |
| `htmlFor` | `string` |  | The id of a native control (input, select, textarea, button). |
| `id` | `string` |  | Give it an id to name a control through aria-labelledby. |
| `required` | `boolean` |  | Draws the required mark. Set aria-required or required on the control too. |
| `optional` | `boolean` |  |  |
| `className` | `string` | `''` |  |

## Accessibility

- `htmlFor` points it at a native control; or give it an `id` and pass it to the control (`Toggle`'s `labelledBy`).
- The required mark is hidden from screen readers: set `required` or `aria-required` on the control too.

## Content

- Write it as the thing the control sets: "Email me about incidents".

## Related

[`Field`](field.md) · [`Fieldset`](fieldset.md) · [`Toggle`](toggle.md)

## Example

```tsx
<div className="flex items-center justify-between"><Label id="notify-label">Email me about incidents</Label><Toggle on={on} onChange={setOn} labelledBy="notify-label" /></div>
```
