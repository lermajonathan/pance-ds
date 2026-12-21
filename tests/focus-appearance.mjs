// Focus you can see (WCAG 2.4.7, 1.4.11, and the area of 2.4.13): tab through docs pages in light, dark,
// high contrast and forced colours, and for every focused control compare a picture of it focused with a picture
// of it unfocused. The pixels that change must differ by at least 3:1 and cover at least most of a 1 px line
// around the control. A ring drawn in a colour too close to the page, a ring clipped by its container, or no ring
// at all fails, whatever the CSS says.
// Run against a built preview:  pnpm build && pnpm preview --port 4173  then  node tests/focus-appearance.mjs [baseUrl]
import { chromium } from 'playwright'

const BASE = process.argv[2] ?? 'http://localhost:4173/en'
const PAGES = ['buttons', 'forms', 'selection', 'navigation', 'overlays', 'table']
const TABS_PER_PAGE = 20
const PAD = 6 // the ring sits up to 4 px outside the border box
const MIN_COVER = 0.8 // share of the control's perimeter, in px, that must change by 3:1 or more
const MODES = {
  light: { colorScheme: 'light' },
  dark: { colorScheme: 'dark' },
  'high contrast': { colorScheme: 'light', contrast: 'more' },
  'forced colours': { colorScheme: 'dark', forcedColors: 'active' },
}

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {})
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' })
const decoder = await browser.newPage()
const failures = []
let checked = 0

// Counts the pixels whose colour differs by 3:1 or more between two same-size PNGs.
const changedPixels = (a, b) => decoder.evaluate(async ([a, b]) => {
  const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `data:image/png;base64,${src}` })
  const [ia, ib] = await Promise.all([load(a), load(b)])
  const px = (img) => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, img.width, img.height).data }
  const da = px(ia), db = px(ib)
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
  const lum = (d, i) => 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2])
  let n = 0
  for (let i = 0; i < da.length; i += 4) {
    const l1 = lum(da, i), l2 = lum(db, i)
    if ((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05) >= 3) n++
  }
  return n
}, [a.toString('base64'), b.toString('base64')])

const focused = () => page.evaluate(() => {
  const a = document.activeElement
  if (!a || a === document.body || !a.closest('main')) return null
  const r = a.getBoundingClientRect()
  return {
    what: `${a.tagName.toLowerCase()}${a.getAttribute('role') ? `[role=${a.getAttribute('role')}]` : ''} "${(a.getAttribute('aria-label') ?? a.textContent ?? '').trim().slice(0, 30)}"`,
    x: r.x, y: r.y, w: r.width, h: r.height,
  }
})

for (const [mode, media] of Object.entries(MODES)) {
  const { contrast, ...rest } = media
  await page.emulateMedia({ forcedColors: 'none', ...rest })
  for (const pg of PAGES) {
    await page.goto(`${BASE}/${pg}`, { waitUntil: 'networkidle' })
    if (contrast) await page.evaluate(() => document.documentElement.setAttribute('data-contrast', 'more'))
    await page.locator('main').first().evaluate((m) => { m.setAttribute('tabindex', '-1'); m.focus(); m.removeAttribute('tabindex') })
    const seen = new Set()
    for (let i = 0; i < TABS_PER_PAGE; i++) {
      await page.keyboard.press('Tab')
      await page.waitForTimeout(40)
      const f = await focused()
      if (!f || seen.has(f.what) || f.w < 2 || f.h < 2) continue
      seen.add(f.what)
      const vp = page.viewportSize()
      const x = Math.max(0, Math.floor(f.x - PAD)), y = Math.max(0, Math.floor(f.y - PAD))
      const clip = { x, y, width: Math.min(vp.width, Math.ceil(f.x + f.w + PAD)) - x, height: Math.min(vp.height, Math.ceil(f.y + f.h + PAD)) - y }
      if (clip.width < 4 || clip.height < 4) continue
      const on = await page.screenshot({ clip, animations: 'disabled', caret: 'hide' })
      await page.evaluate(() => { window.__panceFocus = document.activeElement; document.activeElement.blur() })
      await page.waitForTimeout(40)
      const off = await page.screenshot({ clip, animations: 'disabled', caret: 'hide' })
      await page.evaluate(() => window.__panceFocus?.focus())
      const need = Math.round(MIN_COVER * 2 * (Math.min(f.w, vp.width) + Math.min(f.h, vp.height)))
      const got = await changedPixels(on, off)
      checked++
      if (got < need) failures.push(`${mode} · ${pg}: ${f.what} shows too little focus (${got} px change by 3:1, needs ${need})`)
    }
  }
}
await browser.close()

if (failures.length) {
  console.error(failures.map((f) => `  ✗ ${f}`).join('\n'))
  console.error(`\n${failures.length} failures in ${checked} focused controls`)
  process.exit(1)
}
console.log(`focus appearance ok (${checked} focused controls on ${PAGES.length} pages in ${Object.keys(MODES).length} modes)`)
