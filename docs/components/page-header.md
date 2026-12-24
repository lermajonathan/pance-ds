# PageHeader

> The top of a page: breadcrumbs, the one h1, a line on what the page is for and the page actions.

```tsx
import { PageHeader } from '@pance/react'
```

Source: [`src/components/page-layout.tsx`](../../src/components/page-layout.tsx) · Figma: `Page header`

## When to use

- The `header` of a `PageLayout`.
- Actions that apply to the whole page, such as Export or Save.

## When not to use

- Section titles inside the page: use `Heading` with level 2 or lower.
- More than three actions: group the rest in a `DropdownMenu`.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `ReactNode` | **required** |  |
| `description` | `ReactNode` |  |  |
| `breadcrumbs` | `BreadcrumbItem[]` |  |  |
| `actions` | `ReactNode` |  | Buttons for the whole page, most important last. They move under the title when there is no room. |
| `headingLevel` | `2 \| 1` | `1` | 1 on a page of its own. Use 2 only when the header sits under a heading the app already shows. |
| `className` | `string` | `''` |  |

## Accessibility

- The title is an h1 (`headingLevel` 2 only when the app already shows an h1 above it). Breadcrumbs render as `Breadcrumb`, a named navigation landmark.
- Actions follow the title in the source and wrap under it when there is no room, so the reading and Tab order stay the same.

## Content

- Title: the name of the page or item, a few words, sentence case.
- Description: one sentence on what people do here.
- Put the most important action last.

## Related

[`PageLayout`](page-layout.md) · [`Heading`](heading.md) · [`Breadcrumb`](breadcrumb.md) · [`Button`](button.md)

## Example

```tsx
<PageHeader
  breadcrumbs={[{ label: 'Streams', href: '/streams' }, { label: 'New stream' }]}
  title="New stream"
  description="A stream collects events from one source."
  actions={<Button>Create stream</Button>}
/>
```
