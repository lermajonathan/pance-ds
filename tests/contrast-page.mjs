// Contrast pairs page: the docs site shows every pair that tests/contrast.mjs checks, with its ratio in light, dark,
// high contrast and high contrast dark, so a team can see what Pance promises without reading the test.
// Both read the pairs from one module, so the page cannot drift from the test. Pure Node, no browser.
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const failures = []
const check = (ok, msg) => { if (!ok) failures.push(msg) }
const read = (p) => (fs.existsSync(path.join(root, p)) ? fs.readFileSync(path.join(root, p), 'utf8') : null)
const json = (f) => JSON.parse(read(`tokens/${f}.json`))

// 1. One module holds the pairs and the maths; the test and the page both use it.
let rows = []
try {
  const mod = await import('../src/site/contrast-pairs.ts')
  const files = { primitives: json('primitives'), semantic: json('semantic'), components: json('components') }
  rows = mod.contrastRows(files)
  check(rows.length > 0 && rows.length === mod.createContrast(files).pairs.length, `the page must list every pair the contrast test checks (got ${rows.length})`)
  check(Array.isArray(mod.CONTRAST_MODES) && mod.CONTRAST_MODES.join() === 'light,dark,high-contrast,high-contrast-dark', 'CONTRAST_MODES must be light, dark, high-contrast, high-contrast-dark')
} catch (e) { check(false, `src/site/contrast-pairs.ts cannot be imported: ${e.message.split('\n')[0]}`) }
check(/from '\.\.\/src\/site\/contrast-pairs\.ts'/.test(read('tests/contrast.mjs') ?? ''), 'tests/contrast.mjs must read its pairs from src/site/contrast-pairs.ts')
const groups = new Set()
for (const r of rows) {
  groups.add(r.group)
  check(typeof r.fg === 'string' && typeof r.bg === 'string' && r.group, `row "${r.what}" needs fg, bg and group`)
  for (const m of ['light', 'dark', 'high-contrast', 'high-contrast-dark']) {
    const c = r.modes?.[m]
    check(c && c.ratio > 1 && (c.min === 3 || c.min === 4.5 || c.min === 7) && typeof c.pass === 'boolean', `row "${r.what}" has no ratio and minimum in ${m}`)
  }
}
check(rows.length === 0 || rows.every((r) => r.modes.light.pass && r.modes['high-contrast'].pass && r.modes['high-contrast-dark'].pass), 'every pair must pass in light and both high-contrast modes (the blocking ones)')

// 2. The page: a real table with a caption and headers, tokens only.
const page = read('src/site/contrast.tsx')
check(page !== null, 'src/site/contrast.tsx does not exist')
if (page) {
  check(/export function ContrastPage\b/.test(page), 'contrast.tsx must export ContrastPage')
  check(/contrastRows\(/.test(page), 'contrast.tsx must build its rows with contrastRows()')
  check(/<caption\b/.test(page) && /<th\b[^>]*scope="col"/.test(page), 'the table needs a caption and column headers')
  page.split('\n').forEach((line, i) => {
    if (line.trim().startsWith('//') || line.trim().startsWith('*')) return
    for (const m of line.matchAll(/#[0-9a-fA-F]{3,8}\b|rgba?\(/g)) check(false, `contrast.tsx:${i + 1} raw colour: ${m[0]}`)
  })
}

// 3. Registered in the site, both languages, and the browser tests.
const app = read('src/site/App.tsx') ?? ''
check(/key: 'contrast'/.test(app) && /ContrastPage/.test(app), "App.tsx must register the 'contrast' page")
for (const f of ['tests/axe.mjs', 'tests/visual.mjs']) check(/'contrast'/.test(read(f) ?? ''), `${f} must include the 'contrast' page`)
const shell = read('src/i18n/shell.ts') ?? ''
check((shell.match(/'nav\.contrast'/g) ?? []).length === 2, "src/i18n/shell.ts must define 'nav.contrast' in English and Spanish")
const index = read('src/i18n/index.tsx') ?? ''
check(/\.\.\.contrast\.en/.test(index) && /\.\.\.contrast\.es/.test(index), 'src/i18n/index.tsx must register the contrast dictionary in both languages')
const dict = read('src/i18n/contrast.ts') ?? ''
for (const g of groups) check((dict.match(new RegExp(`'contrast\\.group\\.${g}'`, 'g')) ?? []).length === 2, `src/i18n/contrast.ts must name the group "${g}" in English and Spanish`)

if (failures.length) {
  console.error(failures.map((f) => `  ✗ ${f}`).join('\n'))
  console.error(`\n${failures.length} failures`)
  process.exit(1)
}
console.log(`contrast page ok (${rows.length} pairs in ${groups.size} groups, 4 modes)`)
