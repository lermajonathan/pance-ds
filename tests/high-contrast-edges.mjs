// High-contrast edges (DDR-DS-032, option B): with more contrast on, surfaces and buttons show a 2 px edge at
// 10:1 or more against the page, and keep exactly the size they have without it, so no layout moves.
// Run against a built preview:  pnpm build && pnpm preview --port 4173  then  node tests/high-contrast-edges.mjs [baseUrl]
import { chromium } from 'playwright'

const BASE = process.argv[2] ?? 'http://localhost:4173/en'
const PAGES = { buttons: 6, cards: 3, layout: 2 } // page → how many edged elements it must have at least
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {})
const failures = []
let checked = 0

const measure = (page) => page.evaluate(() => {
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
  const rgb = (c) => (c.match(/[\d.]+/g) ?? []).map(Number)
  const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
  const probe = document.createElement('div')
  probe.style.background = 'var(--pance-color-bg-page)'
  document.body.append(probe)
  const pageBg = rgb(getComputedStyle(probe).backgroundColor)
  probe.remove()
  return [...document.querySelectorAll('main [data-pance-edge]')].slice(0, 40).map((el) => {
    const r = el.getBoundingClientRect(), s = getComputedStyle(el)
    const [a, b] = [lum(rgb(s.outlineColor)), lum(pageBg)].sort((x, y) => y - x)
    return {
      what: `${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 24)}"`,
      w: Math.round(r.width * 100) / 100, h: Math.round(r.height * 100) / 100,
      style: s.outlineStyle, width: parseFloat(s.outlineWidth), offset: parseFloat(s.outlineOffset), ratio: (a + 0.05) / (b + 0.05),
    }
  })
})

for (const scheme of ['light', 'dark']) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce' })
  for (const [pg, least] of Object.entries(PAGES)) {
    await page.goto(`${BASE}/${pg}`, { waitUntil: 'networkidle' })
    const normal = await measure(page)
    if (normal.length < least) failures.push(`${scheme} · ${pg}: only ${normal.length} surfaces or buttons carry data-pance-edge (expected ${least} or more)`)
    for (const n of normal) if (n.style !== 'none' && n.width > 0) failures.push(`${scheme} · ${pg}: ${n.what} draws an edge without high contrast`)
    await page.evaluate(() => document.documentElement.setAttribute('data-contrast', 'more'))
    await page.waitForTimeout(50)
    const high = await measure(page)
    high.forEach((h, i) => {
      const n = normal[i]
      checked++
      if (!n) return
      if (h.w !== n.w || h.h !== n.h) failures.push(`${scheme} · ${pg}: ${h.what} changes size in high contrast (${n.w}×${n.h} → ${h.w}×${h.h})`)
      if (h.style !== 'solid' || h.width < 2 || h.offset > -h.width + 0.01) failures.push(`${scheme} · ${pg}: ${h.what} has no 2 px inset edge in high contrast (outline ${h.style} ${h.width}px, offset ${h.offset}px)`)
      else if (h.ratio < 10) failures.push(`${scheme} · ${pg}: ${h.what} edge is ${h.ratio.toFixed(2)}:1 against the page, needs 10:1`)
    })
  }
  await page.close()
}
await browser.close()

if (failures.length) {
  console.error([...new Set(failures)].map((f) => `  ✗ ${f}`).join('\n'))
  console.error(`\n${new Set(failures).size} failures in ${checked} checks`)
  process.exit(1)
}
console.log(`high-contrast edges ok (${checked} surfaces and buttons in light and dark)`)
