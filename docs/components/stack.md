# Stack

> Lays out children in a column or a row with a gap from the spacing scale.

```tsx
import { Stack } from '@pance/react'
```

Source: [`src/components/page-layout.tsx`](../../src/components/page-layout.tsx) · Figma: Auto layout (no component)

## When to use

- Spacing between the blocks of a page or a card without margins.
- A row of buttons or badges that wraps with `wrap`.

## When not to use

- Grids with columns: use CSS grid.
- Adding meaning: a Stack is a `div` unless you pick `as`.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `direction` | `"horizontal" \| "vertical"` | `'vertical'` |  |
| `gap` | `0 \| 2 \| 3 \| 4 \| 5 \| 6 \| 1 \| 8 \| 10 \| 12` | `4` | Step of the spacing scale between children. |
| `align` | `"start" \| "end" \| "center" \| "stretch" \| "baseline"` |  | Cross-axis alignment. Defaults to stretch in a column and to the start in a row. |
| `justify` | `"start" \| "end" \| "center" \| "between"` |  |  |
| `wrap` | `boolean` | `false` | Let a row wrap onto more lines when it runs out of room. |
| `as` | `"form" \| "div" \| "section" \| "ul" \| "ol" \| "nav" \| "span"` | `'div'` |  |
| `className` | `string` | `''` |  |
| `children` | `ReactNode` |  |  |

## Accessibility

- Adds no role. Pick `as` (`ul`, `section`, `nav`, `form`) when the group is one; a `section` or `form` needs a name to become a landmark.

## Related

[`PageLayout`](page-layout.md) · [`List`](list.md)

## Example

```tsx
<Stack direction="horizontal" gap={2} wrap align="center">
  <Button variant="outlined" severity="secondary">Cancel</Button>
  <Button>Save</Button>
</Stack>
```
