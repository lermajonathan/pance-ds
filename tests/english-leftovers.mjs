// Finds what stays in English on a Spanish page: numbers written the English way ("18,204", "+12.4%", "1.4 M/s") and
// built-in texts of the library that nobody translated. Shared by tests/docs-site.mjs, which reads the sources of the
// docs site, and tests/page-fit.mjs, which reads the pages.
import fs from 'node:fs'

const FIGURE = /(?<![\d.,\w/-])[+\-−]?\$?\d{1,3}(?:,\d{3})+(?:\.\d+)?(?![\d,])|(?<![\d.,\w/-])[+\-−]?\$?\d+\.\d{1,2}(?![\d.])/g
/** A version keeps its point in every language: WCAG 2.2, Pance 1.7, v4.2, and the 1.7 → 2.0 of the maturity radar. */
const VERSION = /\b(?:WCAG|Pance|MCP|Node|React|TLS|v)\s?\d+(?:\.\d+)+/gi
const NAMES = new Set(['2.0'])
/** A step of the spacing scale, shown on its own, is the name of a token (`space.0.5`). */
const STEP = /^0\.5$/

export function englishFigures(text) {
  if (STEP.test(text.trim())) return []
  return (text.replace(VERSION, ' ').match(FIGURE) ?? []).map((m) => m.trim()).filter((m) => !NAMES.has(m))
}

const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')
const strings = (src) => [...src.matchAll(/: '((?:[^'\\]|\\.)+)'/g)].map((m) => m[1])
/** The library's English texts, except the ones that are written the same in Spanish ("Total") and the language tag. */
const labels = read('src/components/labels.tsx')
const spanish = read('src/i18n/ui.ts').split(/^ {2}\},\n {2}\{$/m)[1]
// The docs name components and severities in English on every page: Breadcrumb, Command palette, Warning.
const same = new Set([...strings(spanish), 'en-US', 'Breadcrumb', 'Command palette', 'Warning'])
const builtIn = strings(labels.slice(labels.indexOf('export const defaultLabels'), labels.indexOf('const LabelsContext'))).filter((t) => !same.has(t))
/** The ones with a value inside: "Digit 1 of 6", "Page 3". */
const withValue = [/^Digit \d+ of \d+$/, /^Page \d+$/, /^Notifications, \d+ unread$/, /^\d+ selected$/, /^\d+ results$/, /^(?:Up|Down) [\d.,]+/, /^Sort by /]

/** Whether a whole text (or the end of a name, like ", completed") is one of the library's, still in English. */
export const isEnglishLabel = (text) => { const t = text.trim().replace(/^, /, ''); return builtIn.includes(t) || withValue.some((re) => re.test(t)) }
/** A name built from something that is not text. */
export const isBroken = (text) => /\[object |\bundefined\b|\bNaN\b|\{\w+\}/.test(text)
