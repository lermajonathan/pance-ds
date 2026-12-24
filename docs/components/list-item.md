# ListItem

> One item of a `List`.

```tsx
import { ListItem } from '@pance/react'
```

Source: [`src/components/page-layout.tsx`](../../src/components/page-layout.tsx)

## When to use

- Inside `List` only.

## When not to use

- Outside a `List`: a bare `li` is not valid HTML.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` | `''` |  |
| `children` | `ReactNode` | **required** |  |

## Accessibility

- A native `li`, so its position in the list is announced.

## Related

[`List`](list.md)

## Example

```tsx
<List>
  <ListItem>Docs</ListItem>
</List>
```
