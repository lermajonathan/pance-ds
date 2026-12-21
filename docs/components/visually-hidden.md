# VisuallyHidden

> Text that screen readers announce and the screen does not show.

```tsx
import { VisuallyHidden } from '@pance/react'
```

Source: [`src/components/utility.tsx`](../../src/components/utility.tsx)

## When to use

- Context the layout already gives visually, such as a table caption or the meaning of an icon next to a number.

## When not to use

- Hiding content that sighted people need.
- Naming a button: use `aria-label` on the button.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` | `ReactNode` | **required** |  |
| `className` | `string` | `''` |  |

## Accessibility

- Stays in the accessibility tree and in the reading order, unlike `display: none` or `hidden`.

## Related

[`SkipLink`](skip-link.md)

## Example

```tsx
<p>12 <VisuallyHidden>new messages</VisuallyHidden></p>
```
