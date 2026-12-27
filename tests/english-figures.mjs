// Finds numbers written the English way ("18,204", "+12.4%", "1.4 M/s") in a Spanish text. Shared by
// tests/docs-site.mjs, which reads the texts of the docs site, and tests/page-fit.mjs, which reads the pages.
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
