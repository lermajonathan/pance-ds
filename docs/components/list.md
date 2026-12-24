# List

> A native list, with bullets or numbers (`plain`) or with a rule between items (`divided`).

```tsx
import { List } from '@pance/react'
```

Source: [`src/components/page-layout.tsx`](../../src/components/page-layout.tsx) · Figma: Text with bullets (no component)

## When to use

- Items people read as a set: steps, activity, the members of a team.

## When not to use

- Rows people compare by column: use `DataTable`.
- Choices: use `RadioGroup` or `CheckboxGroup`.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `ordered` | `boolean` | `false` | Render an `ol`, for steps or rankings where the order matters. |
| `variant` | `"plain" \| "divided"` | `'plain'` |  |
| `className` | `string` | `''` |  |
| `children` | `ReactNode` | **required** |  |

## Accessibility

- Renders `ul` or `ol` (`ordered`), so screen readers announce the count. The `divided` variant has no markers and adds `role="list"`, which some browsers drop with the markers.

## Related

[`ListItem`](list-item.md) · [`Stack`](stack.md) · [`DataTable`](data-table.md)

## Example

```tsx
<List variant="divided">
  <ListItem>Paused the billing stream</ListItem>
  <ListItem>Invited Luis Pérez</ListItem>
</List>
```
