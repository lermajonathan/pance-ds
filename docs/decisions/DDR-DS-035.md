# DDR-DS-035: Tree view

- **Status:** Proposed
- **Date:** 2026-12-22
- **Owner:** Design (Jonathan Lerma)

## Context

Pance had no way to show a hierarchy deeper than two levels: `NavMenu` is app navigation with one level of groups, and `Accordion` shows and hides page content. Data-heavy products need folder and file structures, categories and org charts. Tree View is the second base component in block 2 of the plan that came out of the State of Design Systems 2026 audit. The references were the WAI-ARIA tree view pattern, Primer's TreeView and Carbon's tree view.

## Decision

1. **`TreeView`** follows the WAI-ARIA tree pattern: a named `tree`, `treeitem` nodes, a `group` for the children of each open branch, one Tab stop, → and ← to open, enter, close and go up, ↑ ↓ Home End, typeahead and the * key. In right-to-left → and ← swap. Every node has `aria-level`, `aria-setsize` and `aria-posinset`.
2. **Single selection** (chosen by Jonathan on 21 Dec 2026): Enter, Space or a click choose one node, marked with `aria-selected`. Disabled nodes can be reached but not chosen. Multiple selection with checkboxes can be added later without breaking the API.
3. **Data in, like the rest of Pance** (chosen by Jonathan on 21 Dec 2026): `items` with `children`, each with `id`, `label` and optional `meta`, `Icon` and `disabled`. Selection and open branches are controlled (`selected`, `expanded`) or uncontrolled (`defaultSelected`, `defaultExpanded`).
4. **Children on demand** (chosen by Jonathan on 21 Dec 2026): `hasChildren` marks a branch whose children `loadChildren` brings when it first opens. The branch is `aria-busy` while it loads, loading and failures are announced, and a failed branch offers a Retry button.
5. **Out of this version:** drag and drop, renaming in place and actions at the end of a node.

## Tests (written first)

- `pnpm test:treeview`: which nodes show, their level and position, what each key does in both directions, typeahead and *.
- `tests/keyboard.mjs`: on the Navigation page, the tree's name and single Tab stop, aria-expanded on branches only, opening, entering, closing and going up, Home and End, choosing, a disabled node, typeahead, a branch that loads on demand, Retry after a failed load, and *.
- `tests/packages.mjs`: the server render of the tree's roles and states.

## Consequences

A new component and its Figma page, with no new tokens. The focused node draws its ring on its own row, not around the children it holds. In forced colours the chosen node takes `Highlight`. One new string, `treeLoadFailed`, in `PanceProvider` labels. The Navigation page of the docs site gets a demo, so the visual test needs `[visual-change]`.
