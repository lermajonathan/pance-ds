# SkipLink

> A link that stays hidden until the first Tab and jumps past the header to the main content.

```tsx
import { SkipLink } from '@pance/react'
```

Source: [`src/components/utility.tsx`](../../src/components/utility.tsx) · Figma: `Skip link`

## When to use

- Once per page, as the first focusable element, pointing at the `main` landmark.

## When not to use

- Several skip links in a row: one to the main content is enough for most pages.
- Pointing it at an element that does not exist.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `href` | `string` | `'#main'` |  |
| `children` | `ReactNode` |  |  |

## Accessibility

- Bypasses repeated blocks (WCAG 2.4.1). Visible on focus, so sighted keyboard users see where they are (WCAG 2.4.7).
- Enter moves focus to the target, so the next Tab continues inside the main content. Defaults to `#main`; the name comes from `labels.skipToContent`.

## Content

- Keep the default name, "Skip to content", unless the target is not the main content.
- It shows as a box with the focus ring and no underline: it appears on its own, only while focused, so nothing around it needs telling apart (chosen on 21 Dec 2026).

## Related

[`VisuallyHidden`](visually-hidden.md) · [`NavMenu`](nav-menu.md)

## Example

```tsx
<SkipLink />
<header>…</header>
<main id="main" tabIndex={-1}>…</main>
```
