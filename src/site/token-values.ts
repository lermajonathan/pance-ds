import { useEffect, useMemo, useState } from 'react'

/* The value a token has right now, read from the page. The docs pages show these values as text, so they
   follow the theme, more contrast and the brand, and cannot go stale the way a copied hex does.
   A watcher on <html> is used because ThemeProvider sets its attributes after the pages have rendered. */
const ATTRS = ['data-theme', 'data-contrast', 'data-brand']

/** `#fff` as `#ffffff`: the build shortens colours inside CSS variables, and the pages show and compare the long form. */
export const fullHex = (value: string) => {
  const v = value.trim()
  return /^#[0-9a-f]{3}$/i.test(v) ? `#${[...v.slice(1).toLowerCase()].map((c) => c + c).join('')}` : v
}

const readTokens = (names: string[]) => {
  const css = getComputedStyle(document.documentElement)
  return names.map((n) => fullHex(css.getPropertyValue(n)))
}

/** Values of CSS variables such as `--pance-color-fg-default`, by name, kept up to date. Empty text until the page has loaded. */
export function useTokenValues(names: string[]): Record<string, string> {
  const list = names.join(' ')
  const [values, setValues] = useState<string[]>([])
  useEffect(() => {
    const update = () => setValues(readTokens(list.split(' ')))
    update()
    const watcher = new MutationObserver(update)
    watcher.observe(document.documentElement, { attributes: true, attributeFilter: ATTRS })
    const system = window.matchMedia?.('(prefers-contrast: more)')
    system?.addEventListener('change', update)
    return () => { watcher.disconnect(); system?.removeEventListener('change', update) }
  }, [list])
  return useMemo(() => Object.fromEntries(list.split(' ').map((n, i) => [n, values[i] ?? ''])), [list, values])
}

const isHex = (v: string) => /^#[0-9a-f]{6}$/i.test(v)

/** WCAG contrast ratio of two #rrggbb colours, or null while either is not known. */
export function contrastRatio(a: string, b: string): number | null {
  if (!isHex(a) || !isHex(b)) return null
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
