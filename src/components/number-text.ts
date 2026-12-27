/* Pance · How a component writes a number it formats on its own.
   The separators follow `labels.locale`, like dates do, and never the browser, so a Spanish page reads "1,5" and
   not "1.5" on an English browser. Pure functions with no React or DOM, so tests/chart-logic.mjs runs them without a browser. */

const FALLBACK = 'en-US'
const cache = new Map<string, Intl.NumberFormat>()

function formatter(locale: string, options: Intl.NumberFormatOptions) {
  const key = `${locale} ${JSON.stringify(options)}`
  let f = cache.get(key)
  if (!f) {
    try { f = new Intl.NumberFormat(locale, options) } catch { f = new Intl.NumberFormat(FALLBACK, options) }
    cache.set(key, f)
  }
  return f
}

/** "4,200" in English, "4.200" in Spanish (Colombia). */
export const numberText = (n: number, locale: string, options: Intl.NumberFormatOptions = {}) => formatter(locale, options).format(n)

const COMPACT: Intl.NumberFormatOptions = { notation: 'compact', maximumFractionDigits: 1 }
const unitOf = (f: Intl.NumberFormat, n: number) => f.formatToParts(n).find((p) => p.type === 'compact')?.value

/** "2.5K" in English, "2,5 K" in Spanish (Colombia). Some locales write 1 K but 10 k; one axis keeps the first form. */
export function compactText(n: number, locale: string) {
  const f = formatter(locale, COMPACT)
  const thousand = unitOf(f, 1000)
  return f.formatToParts(n).map((p) => (p.type === 'compact' && thousand && p.value.toLowerCase() === thousand.toLowerCase() ? thousand : p.value)).join('')
}
