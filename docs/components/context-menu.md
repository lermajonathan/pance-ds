# ContextMenu

> Actions on the thing under the pointer, opened with a right-click or Shift+F10. It draws the same menu as DropdownMenu.

```tsx
import { ContextMenu } from '@pance/react'
```

Source: [`src/components/overlays.tsx`](../../src/components/overlays.tsx) · Figma: `Menu`, `Menu item` · Tokens: `dropdown-menu.*` in [tokens.md](../tokens.md)

## When to use

- Actions on an item in a dense list or canvas: files, rows, cards, nodes.
- Pass the same items to a DropdownMenu behind a visible More button on that item.

## When not to use

- The only way to reach an action: a context menu cannot be seen and many people never try a right-click. Every action must also be behind a visible button.
- Text fields: the browser keeps its own menu there for copy, paste and spelling.
- Touch-only layouts: there is no long press; use the visible button.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` | `ReactNode` | **required** | The area that opens the menu, such as a row or a card. |
| `items` | `DropdownItem[]` | **required** | The same items as DropdownMenu. |
| `label` | `string` | **required** | Accessible name for the menu, naming the thing it acts on: "Actions for report.pdf". |
| `disabled` | `boolean` | `false` | Leaves the browser's own menu in place. |
| `className` | `string` | `''` |  |

## Accessibility

- The same WAI-ARIA menu as DropdownMenu, named by `label`: arrows and Home/End move and skip disabled actions; Enter runs an action and closes; Escape closes and focus returns; Tab closes and moves on.
- A right-click opens the menu at the pointer; Shift+F10 or the Menu key opens it below the area that holds focus. Focus moves to the first action.
- The menu flips to fit the screen and keeps the reading direction in right-to-left.
- In forced colours the focused action takes the system colours; in high contrast the menu gets its 2 px edge.

## Content

- Name the menu after the thing it acts on: "Actions for report.pdf". Items are verbs; put destructive items last and mark them `danger`.

## Related

[`DropdownMenu`](dropdown-menu.md) · [`Popover`](popover.md)

## Example

```tsx
<ContextMenu label="Actions for report.pdf" items={items}><div className="flex items-center gap-2"><button type="button">report.pdf</button><DropdownMenu label="Actions for report.pdf" items={items} trigger={<IconButton Icon={IconDots} label="More actions for report.pdf" />} /></div></ContextMenu>
```
