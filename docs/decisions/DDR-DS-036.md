# DDR-DS-036: Context menu

- **Status:** Proposed
- **Date:** 2026-12-22
- **Owner:** Design (Jonathan Lerma)

## Context

Pance had menus only behind a button (`DropdownMenu`). Dense products put actions on the thing itself: files, rows, cards and canvas nodes open them with a right-click. A context menu cannot be seen, so many people never find it, and phones have no right-click. Context Menu is the third base component in block 2 of the plan that came out of the State of Design Systems 2026 audit. The references were the WAI-ARIA menu pattern and Radix's ContextMenu.

## Decision

1. **One menu for both** (chosen by Jonathan on 22 Dec 2026): `DropdownMenu` and `ContextMenu` draw the same internal `MenuList`, with the same items, keyboard and look. A fix to one is a fix to both.
2. **`ContextMenu`** wraps an area. A right-click opens the menu at the pointer; Shift+F10 or the Menu key opens it below the area that holds focus. The menu is named by `label`, focus moves to the first action, Escape closes it and returns focus, and it flips to stay on screen in both reading directions. Text fields keep the browser's own menu for copy and paste.
3. **No long press** (chosen by Jonathan on 22 Dec 2026): it clashes with text selection and the system menu on touch screens. Decision 4 covers phones instead.
4. **Every action is also behind a visible button** (chosen by Jonathan on 22 Dec 2026): the docs and the demo pass the same items to a `DropdownMenu` behind a More button on the item. This follows the visible accessibility work of block 1.
5. **Out of this version:** submenus and checkable items, in both menus. A later record can add them to the shared menu.

## Tests (written first)

- `pnpm test:contextmenu`: the opening keys, the text fields that keep the browser menu, and where the menu lands at the point.
- `tests/keyboard.mjs`: on the Overlays page, a right-click opens a named menu at the pointer, Shift+F10 opens one menu below the focused row, arrows skip a disabled action, Enter runs it and focus returns, and the More button holds the same actions.
- `tests/packages.mjs`: the server render opens nothing until asked. `tests/high-contrast.mjs` checks that both menus draw the shared menu with its high-contrast edge.

## Consequences

A new component that reuses the Menu and Menu item components in Figma, with no new tokens or strings. `DropdownMenu` keeps its API and behaviour. The menu renders in a portal at the end of the page, so a parent that clips or transforms does not cut it off. The Overlays page of the docs site gets a demo, so the visual test needs `[visual-change]`.
