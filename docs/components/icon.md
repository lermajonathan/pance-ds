# Icon

> One of the Pance icon aliases at a size of the scale, decorative unless it has a label.

```tsx
import { Icon } from '@pance/react'
```

Source: [`src/components/page-layout.tsx`](../../src/components/page-layout.tsx) · Figma: `Icon`

## When to use

- An icon on its own in a layout, such as a brand mark or a status icon next to text.

## When not to use

- Inside components that take an `Icon` prop (`Button`, `Input`, `Alert`): pass the alias there.
- An icon as the only content of a button: use `IconButton`, which needs a label.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `icon` | `Icon` | **required** | An icon alias from `@pance/react`, such as `IconInfo`. |
| `size` | `"sm" \| "md" \| "lg"` | `'md'` |  |
| `label` | `string` |  | Give it a name only when the icon carries meaning that no text next to it gives; it is then an image. |
| `weight` | `"thin" \| "light" \| "regular" \| "bold" \| "fill" \| "duotone"` |  |  |
| `className` | `string` | `''` |  |

## Accessibility

- Hidden from screen readers by default (`aria-hidden`). With `label` it is `role="img"` named by the label; give one only when no text next to it says the same.
- Sizes come from the scale: sm 16, md 20 and lg 24 px.

## Related

[`IconButton`](icon-button.md) · [`Button`](button.md)

## Example

```tsx
<Icon icon={IconInfo} size="sm" label="More information" />
```
