// Forced colours (Windows contrast themes, WCAG 1.4.11 and 2.4.7): with the author's colours, backgrounds and
// shadows replaced by the system's, every focused control must still show its focus, a switch must still be seen,
// a checked checkbox or radio must still look checked, and charts, meters and progress bars keep their colours.
// Run against a built preview:  pnpm build && pnpm preview --port 4173  then  node tests/forced-colors.mjs [baseUrl]
import { chromium } from 'playwright'

const BASE = process.argv[2] ?? 'http://localhost:4173/en'
const PAGES = ['buttons', 'forms', 'selection', 'navigation', 'overlays', 'table']
const TABS_PER_PAGE = 40
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {})
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await page.emulateMedia({ forcedColors: 'active', colorScheme: 'dark' })
const failures = []
let checked = 0

// What the focused element paints that survives forced colours: an outline (box-shadow is dropped).
const focusPaint = () => page.evaluate(() => {
  const a = document.activeElement
  if (!a || a === document.body || !a.closest('main')) return null
  const s = getComputedStyle(a)
  return {
    what: `${a.tagName.toLowerCase()}${a.getAttribute('role') ? `[role=${a.getAttribute('role')}]` : ''} "${(a.getAttribute('aria-label') ?? a.textContent ?? '').trim().slice(0, 30)}"`,
    style: s.outlineStyle, width: parseFloat(s.outlineWidth),
  }
})

for (const pg of PAGES) {
  await page.goto(`${BASE}/${pg}`, { waitUntil: 'networkidle' })
  await page.locator('main').first().evaluate((m) => { m.setAttribute('tabindex', '-1'); m.focus(); m.removeAttribute('tabindex') })
  const seen = new Set()
  for (let i = 0; i < TABS_PER_PAGE; i++) {
    await page.keyboard.press('Tab')
    // Components animate their focus in (transition-all), so read the outline once it has finished growing.
    let f = await focusPaint()
    for (let t = 0; f && f.style !== 'none' && !(f.width >= 2) && t < 12; t++) { await page.waitForTimeout(50); f = await focusPaint() }
    if (!f || seen.has(f.what)) continue
    seen.add(f.what)
    checked++
    if (f.style === 'none' || !(f.width >= 2)) failures.push(`${pg}: ${f.what} has no visible focus in forced colours (outline ${f.style} ${f.width}px)`)
  }

  // A switch is drawn only with backgrounds; forced colours must still show its track and its thumb.
  for (const sw of await page.locator('main [role="switch"]').all()) {
    const r = await sw.evaluate((el) => {
      const t = getComputedStyle(el), thumb = el.querySelector('span[aria-hidden="true"]')
      const th = thumb ? getComputedStyle(thumb) : null
      const edge = (t.outlineStyle !== 'none' && parseFloat(t.outlineWidth) > 0) || (t.borderStyle !== 'none' && parseFloat(t.borderTopWidth) > 0)
      return { edge, thumb: th ? th.forcedColorAdjust === 'none' || (th.borderStyle !== 'none' && parseFloat(th.borderTopWidth) > 0) : false }
    })
    checked++
    if (!r.edge) failures.push(`${pg}: a switch has no edge in forced colours, so its track disappears`)
    if (!r.thumb) failures.push(`${pg}: a switch thumb has no colour of its own in forced colours, so it disappears`)
    break
  }

  // A slider's handle is drawn with a background, which forced colours remove: it keeps a system colour of its own.
  const thumb = page.locator('main [data-pance-slider] input[type="range"]:not([disabled])').first()
  if (await thumb.count()) {
    checked++
    // The handle is a pseudo-element, which getComputedStyle does not read reliably, so read the rule itself.
    const keeps = await thumb.evaluate((el) => {
      const rules = []
      const walk = (list) => { for (const r of list) { if (r.cssRules) walk(r.cssRules); if (r.selectorText) rules.push(r) } }
      for (const sheet of document.styleSheets) { try { walk(sheet.cssRules) } catch {} }
      return rules.some((r) => r.selectorText.includes('::-webkit-slider-thumb') && r.style.forcedColorAdjust === 'none' && r.parentRule?.conditionText?.includes('forced-colors') && el.matches(r.selectorText.split('::')[0]))
    })
    if (!keeps) failures.push(`${pg}: a slider handle loses its colour in forced colours, so it disappears`)
  }
  // A checked checkbox or radio is told apart by its fill, which forced colours remove: it must keep a system
  // colour fill of its own (forced-color-adjust: none) so checked and unchecked still look different.
  for (const role of ['checkbox', 'radio']) {
    const el = page.locator(`main [role="${role}"][aria-checked="true"]`).first()
    if (!(await el.count())) continue
    checked++
    const keeps = await el.evaluate((n) => getComputedStyle(n).forcedColorAdjust === 'none' || [...n.querySelectorAll('*')].some((c) => getComputedStyle(c).forcedColorAdjust === 'none'))
    if (!keeps) failures.push(`${pg}: a checked ${role} looks the same as an unchecked one in forced colours`)
  }
}

// Data marks are told apart only by colour. Charts keep their own colours inside the plot (chosen on 21 Dec 2026),
// and meters and progress bars keep their fill, so nothing a chart, meter or bar shows turns into one system colour.
for (const pg of ['dataviz', 'metrics', 'feedback']) {
  await page.goto(`${BASE}/${pg}`, { waitUntil: 'networkidle' })
  const lost = await page.evaluate(() => {
    const keeps = (el) => { for (let n = el; n; n = n.parentElement) if (getComputedStyle(n).forcedColorAdjust === 'none') return true; return false }
    const out = []
    const main = document.querySelector('main')
    for (const svg of main.querySelectorAll('svg')) {
      if (svg.querySelectorAll('path, rect, circle, line, polyline').length < 4) continue // icons
      if (!keeps(svg)) out.push(`a chart plot (${svg.getAttribute('width') ?? 'svg'})`)
    }
    for (const bar of main.querySelectorAll('li span[style*="width"]')) if (!keeps(bar)) { out.push('a ranked or diverging bar'); break }
    for (const m of main.querySelectorAll('[role="meter"], [role="progressbar"]')) if (!keeps(m) && ![...m.querySelectorAll('*')].some(keeps)) { out.push(`a ${m.getAttribute('role')}`); break }
    return [...new Set(out)]
  })
  for (const what of lost) { failures.push(`${pg}: ${what} loses its colours in forced colours`) }
  checked++
}
await browser.close()

if (failures.length) {
  console.error([...new Set(failures)].map((f) => `  ✗ ${f}`).join('\n'))
  console.error(`\n${new Set(failures).size} failures in ${checked} checks`)
  process.exit(1)
}
console.log(`forced colours ok (${checked} checks on ${PAGES.length} pages)`)
