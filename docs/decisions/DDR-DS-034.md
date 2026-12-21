# DDR-DS-034: Command palette

- **Status:** Proposed
- **Date:** 2026-12-21
- **Owner:** Design (Jonathan Lerma)

## Context

Pance had no way to search and act from the keyboard across an app. It was the first base component in the plan that came out of the State of Design Systems 2026 audit. The references were SAP's command palette, cmdk (behind shadcn/ui) and the WAI-ARIA combobox pattern. The docs site's own search was an inline field with a dropdown that could not run actions. Pance already takes data arrays for its list components (`Combobox`, `DropdownMenu`, `Select`).

## Decision

1. **`CommandPalette`** is a modal dialog with a WAI-ARIA combobox that controls a listbox of titled groups. Focus stays in the field, the active option is `aria-activedescendant`, and the result count, an empty result and loading are announced in a polite status. Drawn keys are hidden from screen readers and spoken by name.
2. **Data in, like the rest of Pance** (chosen by Jonathan on 21 Dec 2026): `groups` of `items`, each with `id`, `label`, optional `description`, `Icon`, `shortcut`, hidden `keywords`, `disabled` and `onSelect`. Filtering ignores case and accents, needs every word of the query, searches labels, descriptions and keywords, and puts labels that start with the query first. `filter={false}` and `onQueryChange` let an app search on a server.
3. **The shortcut is built in and can be turned off** (chosen by Jonathan on 21 Dec 2026): `shortcut="mod+k"` by default, ⌘K on Apple platforms and Ctrl+K elsewhere; `shortcut={false}` when the app already uses it. One palette per page should own the shortcut. `useCommandShortcut()` gives the opening button the keys to draw and its `aria-keyshortcuts` value.
4. **The docs site uses it** (chosen by Jonathan on 21 Dec 2026): the header search becomes a button that opens the palette over the same index of pages and sections, with ⌘K / Ctrl+K and `/` from any page.
5. **Out of this version:** modes with a prefix, such as "/" for navigation or ">" for actions. They can be added later without breaking the API.

## Tests (written first)

- `pnpm test:commandpalette`: filtering, ranking, accents, keywords, disabled items, the shortcut on each platform, and the keys drawn and spoken.
- `tests/keyboard.mjs`: the dialog's name, the combobox and grouped listbox, the first option active, arrows, Home, End and wrapping that skip disabled options, the active option kept in view, the announced count and empty result, Enter and Escape with focus return, and Ctrl+K on the docs site.
- `tests/packages.mjs`: the server render of the dialog, listbox, group names, active option and spoken shortcut.

## Consequences

A new component and its Figma page. It reuses the modal tokens (`modal.width-xl`), so it adds no tokens. In high contrast the panel gets the 2 px edge (`data-pance-edge`), and in forced colours the active option takes `Highlight`. The docs site header changes from a field to a button, so the visual test needs `[visual-change]`.
