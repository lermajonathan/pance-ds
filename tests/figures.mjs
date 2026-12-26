// Figures in sync (block 6 of the post-audit plan): every number that the README, the package READMEs and
// descriptions, the Figma notes and the docs site quote must match the real count.
//  Code counts are worked out here: components (one docs page each), tokens, colour ramps, icon aliases,
//  contrast pairs, axe pages and keyboard checks. Figma counts come from docs/figma-stats.json, which is
//  updated whenever the Figma file changes.
// Usage: node tests/figures.mjs
import fs from 'node:fs'
import { createContrast } from '../src/site/contrast-pairs.ts'

const root = new URL('..', import.meta.url)
const read = (f) => fs.readFileSync(new URL(f, root), 'utf8')
const json = (f) => JSON.parse(read(f))
const tok = (t) => json(`tokens/${t}.json`)

/* ── The real counts ── */
const components = fs.readdirSync(new URL('docs/components/', root)).filter((f) => f.endsWith('.md') && f !== 'README.md').length
let tokens = 0
const walk = (n) => { if (!n || typeof n !== 'object') return; if ('$value' in n) { tokens++; return } for (const [k, v] of Object.entries(n)) if (!k.startsWith('$')) walk(v) }
for (const t of ['primitives', 'semantic', 'components']) walk(tok(t))
const STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950']
const ramps = Object.values(tok('primitives').color).filter((r) => r && typeof r === 'object' && STEPS.every((s) => r[s])).length
const icons = (read('src/icons.tsx').match(/^export const Icon/gm) ?? []).length
const pairs = createContrast({ primitives: tok('primitives'), semantic: tok('semantic'), components: tok('components') }).pairs.length
const axePages = (read('tests/axe.mjs').match(/const pages = \[([^\]]*)\]/)?.[1].match(/'[^']*'/g) ?? []).length
const keyboard = (read('tests/keyboard.mjs').match(/await test\(/g) ?? []).length
const decisions = fs.readdirSync(new URL('docs/decisions/', root)).filter((f) => /^DDR-DS-\d+\.md$/.test(f)).length
const figma = json('docs/figma-stats.json')
const real = { components, tokens, ramps, icons, pairs, axePages, keyboard, decisions, ...Object.fromEntries(Object.entries(figma).filter(([, v]) => typeof v === 'number').map(([k, v]) => [`figma.${k}`, v])), ...Object.fromEntries(Object.entries(figma.variablesByCollection ?? {}).map(([k, v]) => [`collection.${k}`, v])) }

/* ── Where each number is quoted: file, pattern (one capture per number), and which count each capture is ── */
const CLAIMS = [
  ['README.md', /\*\*Figma library:\*\*[^\n]*?([\d,]+) variables, ([\d,]+) component sets \(([\d,]+) variants\) and ([\d,]+) icons/, ['figma.variables', 'figma.componentSets', 'figma.variants', 'figma.icons']],
  ['README.md', /\*\*Design tokens\*\*: ([\d,]+) tokens/, ['tokens']],
  ['README.md', /\*\*React components\*\*: ([\d,]+) components/, ['components']],
  ['README.md', /\*\*Iconography\*\*: ([\d,]+) semantic aliases/, ['icons']],
  ['README.md', /axe-core, ([\d,]+) pages × 2 viewports/, ['axePages']],
  ['README.md', /`pnpm test:keyboard` \(([\d,]+) behaviour checks\)/, ['keyboard']],
  ['README.md', /axe-core on ([\d,]+) pages/, ['axePages']],
  ['README.md', /Raw values: ([\d,]+) color ramps/, ['ramps']],
  ['README.md', /`pnpm test:contrast` checks ([\d,]+) token pairs/, ['pairs']],
  ['packages/react/README.md', /- ([\d,]+) components with one model/, ['components']],
  ['packages/tokens/README.md', /: ([\d,]+) tokens in three tiers/, ['tokens']],
  ['packages/tokens/package.json', /([\d,]+) W3C DTCG tokens/, ['tokens']],
  ['docs/figma.md', /\(([\d,]+) pages, ([\d,]+) component sets, ([\d,]+) variants; the React library has ([\d,]+) components\)/, ['figma.componentPages', 'figma.componentSets', 'figma.variants', 'components']],
  ['docs/figma.md', /the ([\d,]+) icon components/, ['figma.icons']],
  ['docs/figma.md', /\| Primitives \| Value \| ([\d,]+) \|/, ['collection.Primitives']],
  ['docs/figma.md', /\| Semantic \| [^|]+ \| ([\d,]+) \|/, ['collection.Semantic']],
  ['docs/figma.md', /\| Components \| Value \| ([\d,]+) \|/, ['collection.Components']],
  ['docs/figma.md', /\| Brand \| [^|]+ \| ([\d,]+) \|/, ['collection.Brand']],
  ['docs/figma.md', /\| Density \| [^|]+ \| ([\d,]+) \|/, ['collection.Density']],
  ['docs/figma-community.md', /products: ([\d,]+) React components, ([\d,]+) variables/, ['components', 'figma.variables']],
  ['docs/figma-community.md', /\*\*([\d,]+) variables\*\* in three tiers/, ['figma.variables']],
  ['docs/figma-community.md', /\*\*([\d,]+) component sets, ([\d,]+) variants\*\*, one page per component, for the ([\d,]+) components/, ['figma.componentSets', 'figma.variants', 'components']],
  ['docs/figma-community.md', /\*\*([\d,]+) icons\*\* with semantic names/, ['figma.icons']],
  ['docs/components.md', /^([\d,]+) components in/m, ['components']],
  ['src/i18n/home.ts', /'home\.chip\.components': '([\d,]+) components'/, ['components']],
  ['src/i18n/home.ts', /'home\.chip\.components': '([\d,]+) componentes'/, ['components']],
  ['src/i18n/home.ts', /'home\.chip\.severity': '([\d,]+) design tokens'/, ['tokens']],
  ['src/i18n/home.ts', /'home\.chip\.severity': '([\d,]+) tokens de diseño'/, ['tokens']],
  ['src/i18n/home.ts', /'home\.res\.figma\.body': '([\d,]+) component sets, ([\d,]+) variables and ([\d,]+) variants/, ['figma.componentSets', 'figma.variables', 'figma.variants']],
  ['src/i18n/home.ts', /'home\.res\.figma\.body': '([\d,]+) conjuntos de componentes, ([\d,]+) variables y ([\d,]+) variantes/, ['figma.componentSets', 'figma.variables', 'figma.variants']],
  ['src/i18n/home.ts', /'home\.res\.decisions\.body': '([\d,]+) records/, ['decisions']],
  ['src/i18n/home.ts', /'home\.res\.decisions\.body': '([\d,]+) registros/, ['decisions']],
]

const failures = []
let checked = 0
const num = (s) => Number(s.replace(/[,.]/g, ''))
for (const [file, re, keys] of CLAIMS) {
  const m = read(file).match(re)
  if (!m) { failures.push(`${file}: no text matches ${re} (the sentence that quotes ${keys.join(', ')} was changed or removed)`); continue }
  keys.forEach((k, i) => {
    checked++
    if (num(m[i + 1]) !== real[k]) failures.push(`${file}: says ${m[i + 1]} for ${k}, the real count is ${real[k]}`)
  })
}
const byCollection = Object.values(figma.variablesByCollection ?? {}).reduce((a, b) => a + b, 0)
checked++
if (byCollection !== figma.variables) failures.push(`docs/figma-stats.json: the collections add up to ${byCollection}, not ${figma.variables} variables`)

if (failures.length) {
  console.error(`✗ figures: ${failures.length} of ${checked} out of step`)
  for (const f of failures) console.error('  ✗ ' + f)
  process.exit(1)
}
console.log(`✓ figures: ${checked} numbers match (${components} components, ${tokens} tokens, ${figma.componentSets} Figma component sets)`)
