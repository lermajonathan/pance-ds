# DDR-DS-037: Slider, and RangeSlider deprecated

- **Status:** Accepted
- **Date:** 2026-12-22
- **Owner:** Design (Jonathan Lerma)

## Context

Pance's `RangeSlider` already picks one value, but it carries the name that most systems give the control with two handles. The State of Design Systems 2026 audit counted Slider as missing from Pance for that reason: 31 of the 40 systems have one. It also showed no value, limits or marks, could not be used without holding its state, and named its change handler `onChange` while the newer fields use `onValueChange`. Slider is the fourth base component in block 2 of the plan that came out of the audit.

## Decision

1. **`Slider` is the one-value control, and `RangeSlider` is deprecated** (chosen by Jonathan on 22 Dec 2026). `RangeSlider` keeps its props and renders a `Slider`; it is marked `@deprecated`, warns once in development builds, and is removed in the next major version after two minor releases and 90 days, as DDR-DS-013 asks.
2. **The props follow the newer fields** (chosen by Jonathan on 22 Dec 2026): `value`, `defaultValue` and `onValueChange`, like `NumberField` and `TimeField`, so the slider can be used with or without holding its state.
3. **It stays the native `<input type="range">`** (chosen by Jonathan on 22 Dec 2026): the browser gives it the slider role, its keys in both reading directions and its forced-colours drawing. The visible value (`showValue`), the limits (`showLimits`) and the marks (`marks`) are hidden from screen readers, because `aria-valuetext` already says the value, and `format` writes the same text for both.
4. **Out of this version:** two handles, a vertical slider and a bubble with the value over the handle.

## Tests (written first)

- `pnpm test:slider`: how a value snaps to the steps counted from `min`, its place on the track, and marks given as numbers or with labels.
- `tests/keyboard.mjs`: on the Forms page, a named slider that Home, ArrowRight and End move by step, a visible value that matches the spoken one, marks hidden from screen readers, the hint of its `Field`, and a disabled slider that cannot be focused.
- `tests/packages.mjs`: the server render of the range input, its output and marks, and `RangeSlider` rendering through `Slider`. `tests/forced-colors.mjs` checks that the handle keeps a colour of its own.

## Consequences

A new component that reuses the `range-slider` tokens, with no new tokens or strings. In high contrast the track gets the 2 px edge, and in forced colours the fill takes `Highlight` and the rest of the track the text colour. `warnDeprecated` is the first development-only warning in Pance and the pattern for the next ones. The docs site moves to `Slider`, so the Forms and Right to left pages change and the visual test needs `[visual-change]`. An issue to remove `RangeSlider` in the next major version is still to be opened.
