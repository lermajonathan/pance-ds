# DDR-DS-038: Search field, close button, announcer, label and fieldset

- **Status:** Proposed
- **Date:** 2026-12-22
- **Owner:** Design (Jonathan Lerma)

## Context

These close block 2 of the plan that came out of the State of Design Systems 2026 audit: Search Field, Close Button and Announcement from the 3 November list, and Label and Fieldset, which were still to be confirmed (10 of the 40 systems have each). Jonathan chose one cycle for all of them on 22 Dec 2026: one set of decisions, one page of sketches and one pull request. Pance had no search field (the `DataTable` search was an `Input` with a magnifier and no way to clear), and each component drew its own ×: the ones in `Alert` and `Toast` had no `type="button"`, so inside a form they submitted it.

## Decision

All chosen by Jonathan on 22 Dec 2026.

1. **`SearchField`** is an `input type="search"` with a magnifier and a × that clears it. The × stays out of the Tab order, because Escape clears from the keyboard, and touch screen readers still reach it by its name. Enter runs `onSubmit`, and the props follow the newer fields: `value`, `defaultValue` and `onValueChange`.
2. **A search region only on request:** `landmark` wraps the field in a `role="search"` region named by `label`. Filters stay without one, so pages do not fill with search regions.
3. **`DataTable` searches with `SearchField`**, with no change to its API.
4. **`CloseButton`** is the one × of Pance: always `type="button"`, named ("Close" by default, "Dismiss …" for dismissals), 24 px (`sm`) or 32 px (`md`). `Modal`, `Drawer`, `Alert`, `Toast`, `NotificationCenter` and `SearchField` use it. The remove button of a `TagInput` chip stays as it is.
5. **Announcement is an announcer**, not a visible banner: `announce(message, politeness)` and `useAnnounce()` write to one pair of live regions created on first use, so messages such as "Search cleared" reach screen readers without each component keeping its own region.
6. **`Label` and `Fieldset` are included.** `Label` is the label that `Field` draws, for a control laid out on its own. `Fieldset` is a native `<fieldset>` with a `<legend>`, a `hint` that describes the group, and `disabled` that turns off every field inside it.
7. **`DateInput` waits for a later block:** it is the largest of the set, and `DatePicker` already covers choosing a date.

## Tests (written first)

- `tests/keyboard.mjs`: on the Forms page, a named search input whose × is out of the Tab order, Escape that clears, keeps focus and is announced, Enter that runs `onSubmit`, one named search region, a `Fieldset` named by its legend whose `disabled` reaches every field, and a `Label` that names a switch. On Feedback, every close button is a named `type="button"` of at least 24 px; on Tables, the `DataTable` search is a `SearchField` that Escape clears.
- `tests/packages.mjs`: the server render of the same roles and attributes, and the announcer exports. `tests/high-contrast.mjs` expects `Fieldset` to carry the high-contrast edge.

## Consequences

Four new components and one helper, with no new tokens and one new string, `searchCleared`. The × in `Modal` and `Drawer` grows from 28 to 32 px and the ones in messages stay at 24 px, so several pages change a little and the visual test needs `[visual-change]`. Components that keep their own live region (`CommandPalette`, `TreeView`, `DataTable`) can move to the announcer later. `DateInput` stays on the list for a later block.
