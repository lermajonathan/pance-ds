// Docs site stays in step with the library, checked from the sources (no browser):
//  - search finds every section title the pages show, so a new section cannot be left out
//  - the Color page and the chart palette read the tokens instead of repeating values that go stale
//  - the template preview reloads with every choice in the View menu
//  - one View menu holds contrast, direction, density and brand, at every width; the bars keep one of each control
//  - the Accessibility page is registered, translated and in the browser tests
//  - Spanish texts write 18.204 and 12,4 %, not the English way, and the line next to "Open source" is never cut
//  - the home page names the three packages, the four newest charts, the templates and the decision records
// Usage: node tests/docs-site.mjs
import fs from 'node:fs'
import { englishFigures } from './english-leftovers.mjs'

const root = new URL('..', import.meta.url)
const read = (f) => (fs.existsSync(new URL(f, root)) ? fs.readFileSync(new URL(f, root), 'utf8') : '')
const failures = []
let checked = 0
const check = (ok, what) => { checked++; if (!ok) failures.push(what) }

const app = read('src/site/App.tsx'), showcase = read('src/site/showcase.tsx')
/** The source of one exported function: up to the next top-level function. */
const fn = (src, name) => { const i = src.search(new RegExp(`(^|\\n)(export )?function ${name}\\b`)); if (i < 0) return ''; const rest = src.slice(i + 1); const j = rest.search(/\n(export )?function [A-Z]/); return j < 0 ? rest : rest.slice(0, j) }

/* ── Search covers every section ── */
const pageOf = Object.fromEntries([...app.matchAll(/key: '([a-z0-9-]+)'[^\n]*?Page: ([A-Za-z]+)\b/g)].map((m) => [m[2], m[1]]))
const FILES = { ContrastPage: 'contrast', RtlPage: 'rtl', ModesPage: 'modes', GradientsPage: 'gradients', AccessibilityPage: 'accessibility' }
const index = read('src/site/search-index.ts')
// Each page template repeats the same three sections (Preview, Code, Built from), so the page itself is the useful result.
for (const [name, page] of Object.entries(pageOf)) {
  const src = FILES[name] ? read(`src/site/${FILES[name]}.tsx`) : fn(showcase, name)
  const titles = [...src.matchAll(/<(?:Section|Part)\b[^>]*?\btitle=\{t\('([^']+)'\)\}/g), ...src.matchAll(/<h2 id="[^"]+"[^>]*>\{t\('([^']+)'\)\}/g)].map((m) => m[1])
  for (const key of titles) check(index.includes(`{ page: '${page}', key: '${key}' }`), `search misses the section ${key} of the ${page} page (add it to src/site/search-index.ts)`)
}
for (const [, page, key] of index.matchAll(/\{ page: '([^']+)', key: '([^']+)' \}/g)) check(new RegExp(`key: '${page}'`).test(app) && [...['shell', page, 'contrast', 'a11y', 'templates', 'overlays', 'type', 'table'].map((f) => read(`src/i18n/${f}.ts`)), read('src/i18n/dataviz.ts')].some((d) => d.includes(`'${key}'`)), `the search entry ${page} / ${key} names a page or a text that does not exist`)

/* ── Values come from the tokens ── */
// The build shortens #ffffff to #fff inside the CSS variables, so the reader has to give back the long form.
const live = await import('../src/site/token-values.ts')
check(live.fullHex(' #FFF ') === '#ffffff' && live.fullHex('#0891b2') === '#0891b2' && live.fullHex('rgba(0,0,0,.1)') === 'rgba(0,0,0,.1)', 'fullHex must write #fff as #ffffff and leave other values alone')
check(Math.abs(live.contrastRatio('#ffffff', '#000000') - 21) < 0.001 && live.contrastRatio('', '#000000') === null, 'contrastRatio must give 21 for white on black and null without a colour')
const HEX = /#[0-9a-fA-F]{6}\b/g
const colors = showcase.slice(showcase.indexOf('const RAMPS'), showcase.indexOf('export function TypographyPage'))
check(colors.length > 0 && (colors.match(HEX) ?? []).length === 0, `the Color page repeats ${(colors.match(HEX) ?? []).length} colour values by hand; read them from the tokens`)
for (const r of ['aqua', 'indigo', 'slate', 'emerald', 'sky', 'amber', 'violet', 'rose']) check(new RegExp(`scale: '${r}'`).test(colors), `the Color page has no ${r} ramp`)
check(/'secondary'/.test(colors), 'the Color page has no secondary role')
const palette = showcase.slice(showcase.indexOf("dataviz.palette.title')"), showcase.indexOf("dataviz.form.title')"))
check((palette.match(HEX) ?? []).length === 0, 'the chart palette section repeats colour values by hand')
check(!/const VC = \['#/.test(showcase), 'the chart demos repeat the series colours by hand; use the series tokens')
check(!/serious/.test(palette), 'the palette still shows the retired Serious status')

/* ── Template preview follows the View menu ── */
const key = read('src/site/templates-page.tsx').match(/key=\{`([^`]*)`\}/)?.[1] ?? ''
for (const v of ['resolved', 'moreContrast', 'density', 'brand']) check(key.includes(`\${${v}}`), `the template preview does not reload when ${v} changes`)

/* ── One View menu ── */
const shellFn = app.slice(app.indexOf('function Shell()'))
const menu = read('src/site/view-menu.tsx')
for (const part of ['setDensity', 'setBrand', 'setContrast', 'DirectionControl']) check(menu.includes(part), `the View menu has no ${part}`)
check((shellFn.match(/<ViewMenu\b/g) ?? []).length === 2, 'the desktop bar and the mobile bar each need one View menu')
check(!/<DirSwitch|showContrast/.test(app), 'contrast and direction moved to the View menu; the bar and the drawer must not repeat them')
check((app.match(/<h1\b/g) ?? []).length === 0, 'the bar must not add a second h1: each page has its own')

/* ── Accessibility page ── */
check(/key: 'accessibility'/.test(app), "App.tsx must register the 'accessibility' page")
for (const f of ['tests/axe.mjs', 'tests/visual.mjs']) check(/'accessibility'/.test(read(f)), `${f} must include the 'accessibility' page`)
const a11y = read('src/site/accessibility.tsx')
for (const c of ['SkipLink', 'VisuallyHidden', 'useAnnounce', 'CloseButton', 'forced']) check(a11y.includes(c), `the Accessibility page does not show ${c}`)

/* ── Home ── */
const home = read('src/i18n/home.ts')
const twice = (re, what) => check((home.match(re) ?? []).length === 2, `home: ${what} (English and Spanish)`)
twice(/'home\.chip\.wcag': '[^']*(?:high contrast|alto contraste)'/g, 'the WCAG chip must name high contrast')
twice(/'home\.install\.lede': '[^']*(?:three npm packages|tres paquetes de npm)/g, 'the install text must count three packages')
twice(/'home\.res\.mcp\.body': '[^']*@pance\/mcp/g, 'a card must link @pance/mcp')
twice(/'home\.res\.decisions\.body'/g, 'a card must link the decision records')
for (const c of ['Radar', 'Sankey']) twice(new RegExp(`'home\\.viz\\.[a-z]+\\.\\d': '[^']*${c}`, 'g'), `the chart list must name ${c}`)
twice(/'home\.viz\.parts\.\d': '(?:Funnel|Embudo)/g, 'the chart list must name the funnel')
twice(/'home\.start\.body': '[^']*(?:six templates|seis plantillas)/g, 'the closing must point at the templates')

/* ── Texts that went stale before ── */
const dict = fs.readdirSync(new URL('src/i18n/', root)).map((f) => read(`src/i18n/${f}`)).join('\n')
for (const old of ['validate_palette', 'Pance 1.6', 'WCAG 2.1 contrast', 'Contraste WCAG 2.1', 'four semantic ramps', 'cuatro rampas semánticas', 'two npm packages', 'dos paquetes de npm']) check(!dict.includes(old), `a docs text still says "${old}"`)

/* ── Chart summaries speak the page's language ── */
const charts = read('src/components/charts.tsx')
// What is left of each summary once the ${values} are out must hold no words.
const fixedWords = [...charts.matchAll(/summary=\{(.*)$/gm)].map((m) => m[1].split(/\}\s+(?:table|legend)=|\}$/)[0]).flatMap((s) => [...s.matchAll(/`([^`]*)`/g)].map((m) => m[1].replace(/\$\{[^}]*\}/g, ''))).flatMap((s) => s.match(/[a-z]{3,}/gi) ?? [])
check(fixedWords.length === 0, `a chart summary writes ${fixedWords.join(', ')} in English; take it from the labels so apps can translate it`)
check(!/name: 'Total'/.test(charts), 'the stacked bars read "Total" in English; use the label')
const siteLabels = app.slice(app.indexOf('function SiteLabels'), app.indexOf('function LangRoute'))
const interfaceLabels = read('src/components/labels.tsx').match(/export (?:type|interface) PanceLabels[^{]*\{([\s\S]*?)\n\}/)?.[1] ?? ''
const names = [...interfaceLabels.matchAll(/^  (\w+)\??:/gm)].map((m) => m[1])
check(names.length > 80, 'could not read the label names from src/components/labels.tsx')
for (const n of names) check(new RegExp(`\\b${n}:`).test(siteLabels), `the docs site does not translate the label ${n}`)

/* ── Names for screen readers are texts, in the page's language ── */
for (const f of fs.readdirSync(new URL('src/components/', root)).filter((n) => n.endsWith('.tsx') && n !== 'labels.tsx'))
  for (const [found] of read(`src/components/${f}`).matchAll(/^ {2}\w*(?:label|Label|Text)\w* = (?:'[A-Za-z]|\{[^}\n]*'[a-z]|\([^)\n]*\) => `[A-Z]).*$/gm)) check(false, `src/components/${f} names something in English ("${found.trim().slice(0, 60)}"); read it from the labels so apps can translate it`)
for (const f of fs.readdirSync(new URL('src/site/', root)).filter((n) => n.endsWith('.tsx'))) check(!/\$\{tr\(/.test(read(`src/site/${f}`)), `src/site/${f} puts tr() inside a string, which reads "[object Object]"; use t()`)

/* ── Small text reads on its background, and numbers follow the language ── */
for (const c of showcase.match(/\btext-(?:brand|emerald|sky|amber|rose|violet)-[45]00\b/g) ?? []) check(false, `showcase.tsx uses ${c} for text or icons, under 4.5:1 on white; use the -fg colour of the intent`)
check(!/'home\.res\.figma\.body': '[^']*\d,\d{3}[^']*variantes/.test(home), 'the Spanish home writes thousands with a comma; Spanish uses a point')
check(!/ratio: '\d+\.\d:1'/.test(read('src/site/home-sections.tsx')), 'the contrast ratios on the home page do not follow the language')

for (const f of fs.readdirSync(new URL('src/i18n/', root))) {
  // Each file calls define(english, spanish).
  const src = read(`src/i18n/${f}`), at = src.search(/^ {2}\},\n {2}\{$/m)
  if (!/= define\(/.test(src)) continue
  check(at > 0, `could not find the Spanish texts of src/i18n/${f}`)
  for (const [, k, text] of src.slice(at).matchAll(/'([\w.-]+)': (?:'((?:[^'\\]|\\.)*)'|"[^"]*")/g))
    for (const n of englishFigures(text ?? '')) check(false, `the Spanish text ${k} writes ${n} the English way`)
}
const { figureText } = await import('../src/i18n/figure.ts')
for (const [text, es] of [['18,204', '18.204'], ['+12.4%', '+12,4%'], ['1.4 M/s', '1,4 M/s'], ['$1,284.50', '$1.284,50'], ['3 of 4', '3 of 4']])
  check(figureText(text, 'es') === es && figureText(text, 'en') === text, `figureText must write ${text} as ${es} in Spanish and leave English alone`)
// Cut text reads as a mistake, so the note shows whole or not at all (tests/page-fit.mjs looks at every width).
const tagline = app.slice(app.indexOf('data-pance-tagline'), app.indexOf("t('shell.openSourceNote')"))
check(/flex-wrap/.test(tagline) && /overflow-hidden/.test(tagline) && /whitespace-nowrap/.test(tagline) && !/truncate/.test(tagline), 'the line next to "Open source" can show cut off; let it wrap out of view instead')

// A fixed step stays light or dark whatever the theme, so on a themed surface the text can vanish (white on pale blue in dark).
// Fine when the same class list also sets its own fixed background.
const STEP = '(?:brand|slate|emerald|sky|amber|rose|violet)-\\d+(?:\\/\\d+)?'
const tsx = (d) => fs.readdirSync(new URL(d, root), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? tsx(`${d}${e.name}/`) : e.name.endsWith('.tsx') ? [d + e.name] : []))
for (const f of tsx('src/site/')) for (const [list] of read(f).matchAll(/(["'`])(?:(?!\1)[^\n])*\1/g)) {
  if (new RegExp(`(?<![\\w:-])bg-(?:${STEP}|white|black)`).test(list)) continue
  for (const m of list.match(new RegExp(`(?<![\\w-])(?:hover:(?:bg|text|border)|(?:focus-visible:)(?:ring|outline)|text)-${STEP}`, 'g')) ?? []) check(false, `${f} uses ${m}, which does not follow the theme; use a role from theme.css`)
}
const field = read('src/site/header-search.tsx').match(/rounded-xl border (\S+) bg-surface ps-3/)?.[1]
check(field === 'border-line', `the header search has the border ${field}; the other controls of the header use border-line`)

/* ── A pointer that is not moving never takes the active option ── */
for (const f of ['overlays', 'forms', 'command-palette']) {
  const src = read(`src/components/${f}.tsx`)
  check(!/onMouseEnter=\{[^\n]*setActive/.test(src) && !/onMouseMove=\{\(\)/.test(src), `${f}.tsx makes an option active when the list opens under a resting pointer, which takes it from the keyboard; use onMouseMove with pointerMoved`)
}

if (failures.length) {
  console.error(`✗ docs site: ${failures.length} of ${checked} checks failed`)
  for (const f of failures) console.error('  ✗ ' + f)
  process.exit(1)
}
console.log(`✓ docs site: ${checked} checks`)
