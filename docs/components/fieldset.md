# Fieldset

> Groups several fields under a legend, such as an address, with a native `<fieldset>`. `disabled` turns off every field inside it.

```tsx
import { Fieldset } from '@pance/react'
```

Source: [`src/components/forms.tsx`](../../src/components/forms.tsx) · Figma: `Fieldset`

## When to use

- Fields that only make sense together: an address, a card, a date of birth in three parts.
- A section of a form that can be turned off as a whole.

## When not to use

- One question with several options: use `Field` with `group`, and `RadioGroup` or `CheckboxGroup`.
- Visual grouping only: use `Card` or spacing.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `legend` | `string` | **required** |  |
| `hint` | `string` |  | A line under the legend that describes the whole group. |
| `disabled` | `boolean` |  | Disables every field inside the group. |
| `children` | `ReactNode` | **required** |  |
| `className` | `string` | `''` |  |

## Accessibility

- A native `<fieldset>` with a `<legend>`: screen readers say the legend when focus enters the group.
- `hint` describes the whole group through `aria-describedby`.
- `disabled` disables every field inside, the way the browser does.
- In high contrast it gets the 2 px edge.

## Content

- Write the legend as a noun: "Shipping address".

## Related

[`Field`](field.md) · [`Label`](label.md) · [`Card`](card.md)

## Example

```tsx
<Fieldset legend="Shipping address" hint="Where the order goes"><Field label="Street"><Input /></Field><Field label="City"><Input /></Field></Fieldset>
```
