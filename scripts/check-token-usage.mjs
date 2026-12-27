// Fails if a library component uses a raw palette step, hex/rgba colour or a magic pixel size instead of a token.
// Components must use semantic utilities (bg-primary-solid, text-ink-muted, border-line…) or
// component tokens (bg-(--pance-button-color-primary-filled-bg)), so token edits and themes reach them.
// It also fails when a colour class does not exist in the theme (text-link for text-ink-link): Tailwind skips
// it without a warning, so the element silently keeps the colour it inherits.
import fs from 'node:fs'
import path from 'node:path'
import { compile } from 'tailwindcss'

const dir = 'src/components'
const rules = [
  [/\b(?:bg|text|border|ring|outline|decoration|fill|stroke|from|via|to|divide|shadow)-(?:brand|slate|emerald|sky|amber|violet|rose|orange|gray|zinc|neutral|red|green|blue|cyan|teal|yellow|purple|pink)-\d{2,3}\b/g, 'palette step'],
  [/#[0-9a-fA-F]{3,8}\b(?![^'"`]*\}\})/g, 'hex colour'],
  [/rgba?\(/g, 'rgb() colour'],
  // Sizes, padding, gaps, type and radius must come from the token scale or a component token, not a magic number.
  [/\b(?:min-|max-)?(?:w|h|size|p[trblxy]?|gap(?:-[xy])?|text|rounded(?:-[a-z]+)?|leading|tracking)-\[[0-9.]+(?:px|rem)\]/g, 'magic dimension'],
]
let problems = 0
for (const file of fs.readdirSync(dir).filter((f) => /\.(tsx?|ts)$/.test(f))) {
  const lines = fs.readFileSync(path.join(dir, file), 'utf8').split('\n')
  lines.forEach((line, i) => {
    if (line.trim().startsWith('//') || line.trim().startsWith('*')) return
    for (const [re, what] of rules) for (const m of line.matchAll(re)) {
      problems++
      console.log(`${dir}/${file}:${i + 1}  ${what}: ${m[0]}`)
    }
  })
}

/* ── Classes that do not exist ── */
const styles = { tailwindcss: 'node_modules/tailwindcss/index.css' }
const tailwind = await compile(`@import 'tailwindcss';\n${fs.readFileSync('src/styles/theme.css', 'utf8')}`, {
  loadStylesheet: async (id, base) => { const file = styles[id] ?? path.join(base, id); return { path: file, base: path.dirname(file), content: fs.readFileSync(file, 'utf8') } },
})
const COLOUR = /(?<=[\s'"`])(?:[\w-]+:)*(?:text|bg|border|ring|outline|decoration|fill|stroke|from|via|to|divide|accent|caret|shadow)-[a-z][a-z0-9-]*(?:\/\d+)?(?=[\s'"`])/g
const SVG_ATTRIBUTES = new Set(['fill-opacity', 'stroke-width']) // code samples, not classes
const tsx = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? tsx(path.join(d, e.name)) : e.name.endsWith('.tsx') ? [path.join(d, e.name)] : []))
const known = new Map()
const exists = (c) => { if (!known.has(c)) { const before = tailwind.build([]).length; known.set(c, tailwind.build([c]).length > before) } return known.get(c) }
let missing = 0
for (const file of tsx('src')) fs.readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
  for (const [c] of line.matchAll(COLOUR)) if (!SVG_ATTRIBUTES.has(c) && !exists(c)) { missing++; console.log(`${file}:${i + 1}  class that does not exist: ${c}`) }
})
if (missing) {
  console.log(`\n${missing} class(es) that Tailwind does not know, so they do nothing. Use a colour from src/styles/theme.css.`)
  process.exitCode = 1
}
if (problems) {
  console.log(`\n${problems} hard-coded value(s). Use a semantic utility, the token scale or a component token instead (see docs/tokens.md).`)
  process.exit(1)
}
if (!missing) console.log(`✓ Components only use tokens (colours and dimensions), and the ${known.size} colour classes exist`)
