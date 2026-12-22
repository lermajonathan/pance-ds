# SearchField

> A search input with a magnifier and a × that clears it. Escape clears, Enter runs `onSubmit`.

```tsx
import { SearchField } from '@pance/react'
```

Source: [`src/components/forms.tsx`](../../src/components/forms.tsx) · Figma: `Search field` · Tokens: `input.*` in [tokens.md](../tokens.md)

## When to use

- Filtering a list or a table as the person types.
- The search of a site or app: add `landmark` so it gets a search region.

## When not to use

- Suggestions while typing: use `Combobox`, or `CommandPalette` for pages and actions.
- A field that is not a search: use `Input`.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `string` |  | The text, when you control it. Leave it out and use `defaultValue` to let the field keep it. |
| `defaultValue` | `string` | `''` |  |
| `onValueChange` | `((value: string) => void)` |  |  |
| `onSubmit` | `((value: string) => void)` |  | Called with the text on Enter. |
| `onClear` | `(() => void)` |  | Called after the × or Escape clears the text. |
| `label` | `string` |  | Accessible name when the field is not inside a Field. With `landmark`, it also names the search region. |
| `placeholder` | `string` |  | Defaults to the built-in "Search…" text. |
| `inputSize` | `InputSize` | `'md'` |  |
| `disabled` | `boolean` |  |  |
| `landmark` | `boolean` | `false` | Wraps the field in a role="search" region. Use it for the search of a site or app, not for filters. |
| `name` | `string` |  |  |
| `id` | `string` |  |  |
| `className` | `string` | `''` |  |

Also accepts native `<input type="search">`.

## Accessibility

- The input is `type="search"`, so screen readers announce it as a search.
- Escape clears the text and keeps focus in the field; on an empty field Escape is left alone, so a dialog around it can still close.
- The × is named "Clear search" and kept out of the Tab order, because Escape does the same from the keyboard; touch screen readers still reach it.
- Clearing is announced as "Search cleared" through the announcer (`useAnnounce`).
- `landmark` wraps it in a `role="search"` region named by `label`. Leave it off for filters, so the page does not fill with search regions.

## Content

- Say what is searched in the label or placeholder: "Search streams", not just "Search".

## Related

[`Input`](input.md) · [`Combobox`](combobox.md) · [`CommandPalette`](command-palette.md)

## Example

```tsx
<SearchField label="Search streams" value={v} onValueChange={setV} onSubmit={(q) => go('/search?q=' + q)} />
```
