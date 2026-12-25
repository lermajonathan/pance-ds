// Token modes beyond colour (DDR-DS-041): density and brand themes.
//  Tokens (no browser):
//  - a brand ramp color.brand.50–950 that every brand colour in the semantic tier goes through, so a brand swap
//    reaches buttons, links, focus and soft fills; each step names its value for every extra brand (pance.brands)
//  - the indigo primitive ramp, 11 steps
//  - every density token has a compact and a comfortable value, ordered compact ≤ default ≤ comfortable,
//    and no control height in compact goes under the 24px target size (WCAG 2.5.8)
//  - the CSS has a brand block on <html> and density blocks that work on any element, so a section can be compact
//  Browser (docs site, page /modes):
//  - Button and Input heights follow data-density on <html> and on a nested container
//  - DataTable rows follow the density when they have no density prop
//  - nothing you can press on the page is under 24px tall in compact
//  - data-brand="indigo" turns the primary button indigo; the page's controls set and remember both choices
// Usage: pnpm build && pnpm preview --port 4173 &  node tests/token-modes.mjs [baseUrl]
//        node tests/token-modes.mjs --tokens-only   (skips the browser)
import fs from 'node:fs'

const root = new URL('..', import.meta.url)
const read = (f) => fs.readFileSync(new URL(f, root), 'utf8')
const json = (f) => JSON.parse(read(f))
const failures = []
let checked = 0
const check = (ok, what) => { checked++; if (!ok) failures.push(what) }

const primitives = json('tokens/primitives.json'), semantic = json('tokens/semantic.json'), components = json('tokens/components.json')
const STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950']
const BRANDS = ['indigo']
const get = (tree, path) => path.split('.').reduce((n, k) => (n && typeof n === 'object' ? n[k] : undefined), tree)

/* ── Brand ramp ── */
for (const s of STEPS) {
  check(/^#[0-9a-f]{6}$/i.test(get(primitives, `color.indigo.${s}`)?.$value ?? ''), `primitive color.indigo.${s} exists`)
  const t = get(semantic, `color.brand.${s}`)
  check(t?.$value === `{color.aqua.${s}}`, `color.brand.${s} defaults to {color.aqua.${s}}`)
  for (const b of BRANDS) check(t?.$extensions?.['pance.brands']?.[b] === `{color.${b}.${s}}`, `color.brand.${s} names {color.${b}.${s}} for the ${b} brand`)
}
const direct = []
const walk = (n, p) => {
  if (!n || typeof n !== 'object') return
  if ('$value' in n) { if (!p.startsWith('color.brand.') && JSON.stringify(n).includes('{color.aqua.')) direct.push(p); return }
  for (const [k, v] of Object.entries(n)) if (!k.startsWith('$')) walk(v, p ? `${p}.${k}` : k)
}
walk(semantic, ''); walk(components, '')
check(direct.length === 0, `no token points at the aqua ramp directly, only through color.brand (found ${direct.join(', ') || 'none'})`)

/* ── Density ── */
const all = { primitives, semantic, components }
const lookup = (path) => { for (const tier of Object.values(all)) { const t = get(tier, path); if (t && '$value' in t) return t } }
const toPx = (v, depth = 0) => {
  if (depth > 10) throw new Error('alias loop')
  const m = String(v).match(/^\{([^}]+)\}$/)
  if (m) return toPx(lookup(m[1])?.$value, depth + 1)
  return parseFloat(v)
}
const HEIGHTS = ['button.size.sm.height', 'button.size.md.height', 'button.size.lg.height', 'input.size.sm.height', 'input.size.md.height', 'input.size.lg.height', 'segmented-control.height.sm', 'segmented-control.height.md', 'segmented-control.height.lg']
const SPACES = ['button.size.md.padding-x', 'input.size.md.padding-x', 'card.padding', 'modal.padding', 'panel.header-padding-x', 'panel.header-padding-y', 'data-table.cell-padding-y', 'field.gap']
for (const path of [...HEIGHTS, ...SPACES]) {
  const t = get(components, path)
  const modes = t?.$extensions?.['pance.modes'] ?? {}
  check(modes.compact !== undefined && modes.comfortable !== undefined, `${path} has compact and comfortable values`)
  if (modes.compact === undefined || modes.comfortable === undefined) continue
  const [c, d, f] = [toPx(modes.compact), toPx(t.$value), toPx(modes.comfortable)]
  check(c <= d && d <= f, `${path}: compact ${c} ≤ default ${d} ≤ comfortable ${f}`)
  if (HEIGHTS.includes(path)) check(c >= 24, `${path} in compact is ${c}px (needs ≥ 24px, WCAG 2.5.8)`)
}
check(toPx(get(components, 'data-table.cell-padding-y')?.$value) === toPx(get(components, 'data-table.cell-padding-y-default')?.$value), 'data-table.cell-padding-y defaults to the default row padding')

/* ── Generated CSS ── */
const css = read('src/styles/tokens.css'), theme = read('src/styles/theme.css')
const blockOf = (sel) => { const i = css.indexOf(`${sel} {`); return i < 0 ? '' : css.slice(i, css.indexOf('}', i)) }
const brandBlock = blockOf(":root[data-brand='indigo']")
check(STEPS.every((s) => brandBlock.includes(`--pance-color-brand-${s}: var(--pance-color-indigo-${s})`)), "tokens.css has a :root[data-brand='indigo'] block that swaps the 11 brand steps")
for (const d of ['compact', 'default', 'comfortable']) {
  const b = blockOf(`[data-density='${d}']`)
  check(b.includes('--pance-button-size-md-height'), `tokens.css has a [data-density='${d}'] block (any element) with the button height`)
  check(b.includes('--pance-data-table-cell-padding-y:'), `[data-density='${d}'] also sets the DataTable row padding`)
}
check(STEPS.every((s) => theme.includes(`--color-brand-${s}: var(--pance-color-brand-${s})`)), 'theme.css maps brand-* utilities onto the brand ramp, not onto aqua')

/* ── Browser ── */
if (!process.argv.includes('--tokens-only')) {
  const { chromium } = await import('playwright')
  const BASE = process.argv.slice(2).find((a) => a.startsWith('http')) ?? 'http://localhost:4173/en'
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {})
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
  // Buttons animate colour and size; give a change a moment to land before reading it.
  const settle = () => page.waitForTimeout(350)
  await page.goto(`${BASE}/modes`, { waitUntil: 'networkidle' })
  const demo = page.locator('[data-pance-modes-demo]')
  check(await demo.count() === 1, 'page /modes has the live demo ([data-pance-modes-demo])')
  const nested = page.locator('[data-pance-modes-nested]')
  check(await nested.count() === 1, 'page /modes has the nested compact example ([data-pance-modes-nested])')
  if (await demo.count() && await nested.count()) {
    const measure = () => page.evaluate(() => {
      const d = document.querySelector('[data-pance-modes-demo]'), n = document.querySelector('[data-pance-modes-nested]')
      const h = (el) => (el ? Math.round(el.getBoundingClientRect().height) : 0)
      const td = d.querySelector('tbody td')
      return {
        button: h(d.querySelector('button[data-pance-button-size="md"], [data-pance-modes-button]')),
        input: h(d.querySelector('input')?.closest('[data-pance-input]') ?? d.querySelector('input')),
        row: td ? parseFloat(getComputedStyle(td).paddingTop) : 0,
        nestedButton: h(n.querySelector('[data-pance-modes-button]')),
      }
    })
    const want = { compact: { button: 32, row: 8 }, default: { button: 40, row: 14 }, comfortable: { button: 48, row: 20 } }
    for (const [d, w] of Object.entries(want)) {
      await page.evaluate((v) => document.documentElement.setAttribute('data-density', v), d)
      await settle()
      const m = await measure()
      check(m.button === w.button, `${d}: md button is ${m.button}px (want ${w.button})`)
      check(m.input === w.button, `${d}: md input is ${m.input}px (want ${w.button})`)
      check(m.row === w.row, `${d}: DataTable cell padding is ${m.row}px (want ${w.row})`)
      check(m.nestedButton === 32, `${d}: the button inside the nested compact section stays 32px (is ${m.nestedButton})`)
    }
    await page.evaluate(() => document.documentElement.setAttribute('data-density', 'compact'))
    await settle()
    const small = await page.evaluate(() => [...document.querySelectorAll('main button, main input:not([type=hidden]), main select, main [role=switch], main [role=radio], main [role=tab]')]
      .filter((el) => { const r = el.getBoundingClientRect(); return r.width && r.height && getComputedStyle(el).visibility !== 'hidden' && !el.closest('[aria-hidden="true"]') && el.type !== 'checkbox' && el.type !== 'radio' })
      .map((el) => ({ h: el.getBoundingClientRect().height, what: (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 30) }))
      .filter((x) => x.h < 24 - 0.5))
    check(small.length === 0, `compact: everything you can press is ≥ 24px tall (too small: ${small.map((s) => `${s.what} ${s.h}px`).join(', ') || 'none'})`)
    await page.evaluate(() => document.documentElement.removeAttribute('data-density'))
  }
  // Brand: the primary button is filled with indigo.700 (the light-mode solid step)
  const hex = get(primitives, 'color.indigo.700').$value
  const want = `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`
  await page.evaluate(() => document.documentElement.setAttribute('data-brand', 'indigo'))
  await settle()
  const bg = await page.evaluate(() => { const b = document.querySelector('[data-pance-modes-demo] [data-pance-modes-button]'); return b ? getComputedStyle(b).backgroundColor : '' })
  check(bg === want, `data-brand="indigo" turns the primary button indigo.700 ${want} (is ${bg || 'missing'})`)
  await page.evaluate(() => document.documentElement.removeAttribute('data-brand'))
  // The page's own controls set the attributes through ThemeProvider and remember them
  const densityRadio = page.locator('[data-pance-modes-controls] [role=radio]', { hasText: /compact|compacta/i })
  const brandRadio = page.locator('[data-pance-modes-controls] [role=radio]', { hasText: /indigo|índigo/i })
  check(await densityRadio.count() === 1 && await brandRadio.count() === 1, 'the page has density and brand controls')
  if (await densityRadio.count() === 1 && await brandRadio.count() === 1) {
    await densityRadio.click(); await brandRadio.click()
    const attrs = () => page.evaluate(() => ({ d: document.documentElement.getAttribute('data-density'), b: document.documentElement.getAttribute('data-brand') }))
    let a = await attrs()
    check(a.d === 'compact' && a.b === 'indigo', `the controls set data-density and data-brand on <html> (got ${a.d}, ${a.b})`)
    await page.reload({ waitUntil: 'networkidle' })
    a = await attrs()
    check(a.d === 'compact' && a.b === 'indigo', `the choices survive a reload (got ${a.d}, ${a.b})`)
    await page.evaluate(() => { localStorage.removeItem('pance-density'); localStorage.removeItem('pance-brand') })
  }
  await browser.close()
}

if (failures.length) {
  console.error(`✗ token modes: ${failures.length} of ${checked} checks failed`)
  for (const f of failures) console.error('  ✗ ' + f)
  process.exit(1)
}
console.log(`✓ token modes: ${checked} checks pass`)
