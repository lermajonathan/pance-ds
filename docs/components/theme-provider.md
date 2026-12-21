# ThemeProvider

> Chooses light, dark or system and sets `data-theme` on the document; also holds the contrast choice and sets `data-contrast`.

```tsx
import { ThemeProvider } from '@pance/react'
```

Source: [`src/components/theme.tsx`](../../src/components/theme.tsx)

## When to use

- Once at the app root.

## When not to use

- Nesting providers.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `defaultMode` | `ThemeMode` | `'system'` |  |
| `storageKey` | `string` | `DEFAULT_KEY` |  |
| `contrastKey` | `string` | `CONTRAST_KEY` |  |
| `children` | `ReactNode` | **required** |  |

## Accessibility

- The system choice follows `prefers-color-scheme`. The choice is stored in `localStorage` and the app still works if storage is blocked. Inline `themeInitScript()` in `<head>` to avoid a flash.
- Contrast starts as `system`, which follows `prefers-contrast: more` with no attribute set. `setContrast('more')` or `'normal'` from `useTheme()` overrides it and is remembered under `pance-contrast` (DDR-DS-032).

## Related

[`ThemeToggle`](theme-toggle.md)

## Example

```tsx
<ThemeProvider defaultMode="system"><App /></ThemeProvider>
```
