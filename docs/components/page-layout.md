# PageLayout

> The regions of a whole page, each its own landmark: header, main, an optional named pane and footer.

```tsx
import { PageLayout } from '@pance/react'
```

Source: [`src/components/page-layout.tsx`](../../src/components/page-layout.tsx) · Figma: `Page layout`

## When to use

- The root of every page of an app, and of every page template (DDR-DS-040).
- A page with secondary content beside the main content, such as filters or a summary: pass it as `pane` with a `paneLabel`.

## When not to use

- A section inside a page: it adds landmarks, so use it once per page. Use `Stack` or `Card` inside it.
- App navigation: keep the app's own `NavMenu` around it; `PageLayout` has no sidebar.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `header` | `ReactNode` |  | Usually a `PageHeader`. Rendered in a `header` element, the page's banner. |
| `children` | `ReactNode` | **required** | The main content, in a `main` element. |
| `pane` | `ReactNode` |  | Secondary content beside the main content on wide screens, such as filters or related details. |
| `paneLabel` | `string` |  | Name of the pane's landmark, such as "Filters". Required with a pane. |
| `footer` | `ReactNode` |  |  |
| `mainId` | `string` | `'main'` | Id of the main element, which the skip link points at. |
| `skipLink` | `boolean` | `true` | Render a skip link to the main content first. Turn it off only when the app already has one. |
| `className` | `string` | `''` |  |

## Accessibility

- Renders `header` (banner), `main`, `aside` (complementary, named by `paneLabel`) and `footer` (contentinfo), so screen-reader users can jump between regions. In development it warns when a pane has no `paneLabel`.
- Starts with a `SkipLink` to `main` (turn it off with `skipLink={false}` when the app already has one). `main` gets `tabIndex={-1}` so the skip link can move focus to it.
- The pane comes after the main content in the source, so it is read after it; on wide screens it sits beside it, on narrow screens below it.

## Content

- Put a `PageHeader` in `header`, so the page has exactly one h1.

## Related

[`PageHeader`](page-header.md) · [`Stack`](stack.md) · [`SkipLink`](skip-link.md) · [`NavMenu`](nav-menu.md)

## Example

```tsx
<PageLayout header={<PageHeader title="Streams" />} pane={<p>Filters</p>} paneLabel="Filters" footer="Updated a minute ago">
  <p>Main content</p>
</PageLayout>
```
