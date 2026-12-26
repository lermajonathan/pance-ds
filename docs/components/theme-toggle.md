# ThemeToggle

> A Light / Dark / System radio group wired to `ThemeProvider`, with an optional More contrast switch.

```tsx
import { ThemeToggle } from '@pance/react'
```

Source: [`src/components/theme.tsx`](../../src/components/theme.tsx) · Figma: `Theme toggle`

## When to use

- Settings or header.
- Add `showContrast` where people choose how the app looks, so they can turn high contrast on or off whatever their system says.
- Add `iconOnly` in a header with little room: sun, moon and screen, each with its name for screen readers and on hover.

## When not to use

- Outside a `ThemeProvider`.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `size` | `"sm" \| "md" \| "lg"` | `'sm'` |  |
| `showContrast` | `boolean` | `false` |  |
| `iconOnly` | `boolean` | `false` |  |
| `className` | `string` | `''` |  |

## Accessibility

- Radio group: one Tab stop, arrows move and select. Strings come from `labels.theme*`.
- The More contrast switch is named by its visible text (`labels.contrastMore`). Until it is used, contrast follows the system.

## Related

[`ThemeProvider`](theme-provider.md) · [`SegmentedControl`](segmented-control.md)

## Example

```tsx
<ThemeToggle showContrast />
```
