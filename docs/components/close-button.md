# CloseButton

> The × that closes a dialog or dismisses a message. Always a named `type="button"` of at least 24 px.

```tsx
import { CloseButton } from '@pance/react'
```

Source: [`src/components/close-button.tsx`](../../src/components/close-button.tsx) · Figma: `Close button` · Tokens: `button.*` in [tokens.md](../tokens.md)

## When to use

- Closing a custom dialog, panel or popover.
- Dismissing a message, a card or a notification: name what goes away.

## When not to use

- Removing a value from a field or a chip: `TagInput` has its own remove button.
- Cancelling a task: a `Button` that says "Cancel" is clearer.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` |  | Accessible name. Defaults to the built-in "Close" text; for a dismissal, name what goes away: "Dismiss Saved". |
| `size` | `"sm" \| "md"` | `'md'` | `sm` (24 px) for messages and fields, `md` (32 px) for dialogs and drawers. |
| `tone` | `"default" \| "inherit"` | `'default'` | `inherit` takes the text colour of the surface it sits on, for solid alerts. |
| `onClick` | `((e: MouseEvent<HTMLButtonElement>) => void)` |  |  |
| `tabIndex` | `number` |  | Pass -1 to keep it out of the Tab order when a key does the same (SearchField clears with Escape). |
| `className` | `string` | `''` | Position and margins, e.g. "-m-1". |

## Accessibility

- Named by `label`, "Close" by default. For a dismissal, name what goes away: "Dismiss Saved".
- Always `type="button"`, so it never submits the form around it.
- `sm` is 24 px and `md` is 32 px, so both meet WCAG 2.5.8.
- Modal, Drawer, Alert, Toast, NotificationCenter and SearchField use it.

## Content

- Do not add a visible "Close" next to it; one way to close is enough.

## Related

[`IconButton`](icon-button.md) · [`Modal`](modal.md) · [`Alert`](alert.md)

## Example

```tsx
<CloseButton label="Dismiss Saved" size="sm" onClick={close} />
```
