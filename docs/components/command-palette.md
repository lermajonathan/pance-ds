# CommandPalette

> A dialog to search and act from the keyboard: titled groups of pages, items and commands.

```tsx
import { CommandPalette } from '@pance/react'
```

Source: [`src/components/command-palette.tsx`](../../src/components/command-palette.tsx) · Figma: `Command palette`, `Command item` · Tokens: `modal.*` in [tokens.md](../tokens.md)

## When to use

- Jumping to any page, record or setting in an app with many of them.
- Running actions without hunting through menus; show their shortcuts so people learn them.
- Recent items: pass them as the first group when the query is empty.

## When not to use

- Choosing a value in a form: use `Combobox` or `Select`.
- The only way to reach something: every command must also be reachable without the palette.
- Searching long content with snippets and filters: build a search page.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `open` | `boolean` | **required** | Whether the palette is showing. |
| `onOpenChange` | `(open: boolean) => void` | **required** | Called with `true` when the shortcut opens it and `false` on Escape, a click outside or after an item runs. |
| `groups` | `CommandGroup[]` | **required** | Titled groups of items, in the order they appear. Empty groups are hidden while filtering. |
| `label` | `string` |  | Accessible name of the dialog and its search field. |
| `placeholder` | `string` |  | Placeholder of the search field. Defaults to the built-in search label. |
| `loading` | `boolean` | `false` | Shows placeholder rows while the app fetches results. |
| `filter` | `boolean` | `true` | Set to false when the app filters on its own, for example on a server. |
| `onQueryChange` | `((query: string) => void)` |  | Called on every keystroke, to fetch results from a server. |
| `shortcut` | `string \| false` | `'mod+k'` | Global shortcut, e.g. 'mod+k' (⌘K / Ctrl+K) or 'mod+shift+p'. One palette per page should own it; `false` turns it off. |
| `emptyText` | `((query: string) => ReactNode)` |  | Text when nothing matches; receives the query. Defaults to the built-in noResults label. |

## Accessibility

- A modal dialog with a WAI-ARIA combobox that controls a listbox. Each group is a `role="group"` named by its heading.
- Focus stays in the field. ↑ ↓ Home End move the active option (`aria-activedescendant`), skipping disabled items; Enter runs it; Escape closes and focus returns to where it was.
- The result count, an empty result and loading are announced in a polite status. Drawn keys are hidden and spoken by name, e.g. "Command Shift D".
- In forced colours the active option takes Highlight; in high contrast the panel gets its 2 px edge.
- Name the button that opens it with its shortcut: `useCommandShortcut()` gives the keys to draw and the `aria-keyshortcuts` value.

## Content

- Write labels as the page name or a verb ("Switch to dark theme"). Put context in `description` and synonyms in `keywords`.

## Related

[`Combobox`](combobox.md) · [`DropdownMenu`](dropdown-menu.md) · [`Modal`](modal.md)

## Example

```tsx
<CommandPalette open={open} onOpenChange={setOpen} label="Search the app" groups={[{ label: 'Go to', items: [{ id: 'settings', label: 'Settings', description: 'Account', Icon: IconGear, shortcut: ['⌘', ','], keywords: ['preferences'], onSelect: () => go('/settings') }] }]} />
```
