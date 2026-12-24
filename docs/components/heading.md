# Heading

> A heading whose level, for the page outline, is set apart from its size, for the eye.

```tsx
import { Heading } from '@pance/react'
```

Source: [`src/components/page-layout.tsx`](../../src/components/page-layout.tsx) · Figma: `Heading`

## When to use

- Section titles in a page or a card.
- A heading that has to look smaller or bigger than its level, such as an h2 in a narrow card.

## When not to use

- Text that only looks bold and names no section: use a `p` with a type utility.
- The page title: `PageHeader` already renders it as the h1.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `level` | `HeadingLevel` | **required** | The heading level in the page outline: one h1 per page, then no skipped levels. |
| `size` | `"display" \| "h1" \| "h2" \| "h3" \| "h4"` |  | The look. Defaults to the size of the level (h4 for levels 4 to 6). |
| `id` | `string` |  |  |
| `className` | `string` | `''` |  |
| `children` | `ReactNode` | **required** |  |

## Accessibility

- `level` sets the tag (h1 to h6), which is what screen readers list and jump between. Keep one h1 per page and never skip a level.
- `size` changes only the look (display, h1 to h4), so the outline can be fixed without changing the design (DDR-DS-040).

## Related

[`PageHeader`](page-header.md) · [`Accordion`](accordion.md) · [`EmptyState`](empty-state.md)

## Example

```tsx
<Heading level={2} size="h4">Notifications</Heading>
```
