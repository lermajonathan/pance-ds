# ThemeProvider

> Chooses light, dark or system and sets `data-theme` on the document; also holds the contrast, density and brand choices and sets `data-contrast`, `data-density` and `data-brand`.

```tsx
import { ThemeProvider } from '@pance/react'
```

Source: [`src/components/theme.tsx`](../../src/components/theme.tsx)

## When to use

- Once at the app root.
- `defaultDensity` (`compact`, `default`, `comfortable`) and `defaultBrand` (`aqua`, `indigo` or your own) set the starting point; `useTheme()` gives `density`, `setDensity`, `brand` and `setBrand` (DDR-DS-041).
- For one dense section inside a normal page, put `data-density="compact"` on that section instead of changing the page.

## When not to use

- Nesting providers.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `defaultMode` | `ThemeMode` | `'system'` |  |
| `defaultDensity` | `Density` | `'default'` | Density for the whole page until the person picks one. A section can still set its own `data-density`. |
| `defaultBrand` | `BrandTheme` | `'aqua'` | Brand theme until the person picks one. |
| `storageKey` | `string` | `DEFAULT_KEY` |  |
| `contrastKey` | `string` | `CONTRAST_KEY` |  |
| `densityKey` | `string` | `DENSITY_KEY` |  |
| `brandKey` | `string` | `BRAND_KEY` |  |
| `children` | `ReactNode` | **required** |  |

## Accessibility

- The system choice follows `prefers-color-scheme`. The choice is stored in `localStorage` and the app still works if storage is blocked. Inline `themeInitScript()` in `<head>` to avoid a flash.
- Contrast starts as `system`, which follows `prefers-contrast: more` with no attribute set. `setContrast('more')` or `'normal'` from `useTheme()` overrides it and is remembered under `pance-contrast` (DDR-DS-032).
- Density and brand are remembered under `pance-density` and `pance-brand`. Compact never takes a control under 24px tall (WCAG 2.5.8), and every brand passes the same contrast pairs as aqua in all four colour modes.

## Related

[`ThemeToggle`](theme-toggle.md)

## Example

```tsx
<ThemeProvider defaultMode="system" defaultDensity="default" defaultBrand="aqua"><App /></ThemeProvider>
```
