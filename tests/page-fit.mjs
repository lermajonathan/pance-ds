// Every page of the docs site fits its screen and writes numbers in its language. In a browser, for each page in English and Spanish:
//  - at 360 and 390 px, nothing in the flow of the page runs past the edge of the screen, where it would be cut or make the
//    page scroll sideways. What scrolls inside its own box (tables, code) and what floats (tooltips, menus) does not count
//  - at those widths, a calendar stays inside the box that holds it
//  - no Spanish page writes a number the English way ("1.5", "18,204"), except code, versions and names
//  - no Spanish page keeps a built-in text of the library in English ("Digit 1 of 6"), and no name reads "[object Object]"
// and on the home page, from 1280 to 1920 px: the line next to "Open source" shows whole or not at all, never cut.
// Usage: pnpm build && pnpm preview --port 4173 &  node tests/page-fit.mjs [baseUrl]
import { chromium } from 'playwright'
import fs from 'node:fs'
import { englishFigures, isBroken, isEnglishLabel } from './english-leftovers.mjs'

const ORIGIN = (process.argv.slice(2).find((a) => a.startsWith('http')) ?? 'http://localhost:4173/en').replace(/\/(en|es)\/?$/, '')
// The same pages axe looks at, so a new page is added in one place.
const list = fs.readFileSync(new URL('./axe.mjs', import.meta.url), 'utf8').match(/const pages = \[([^\]]*)\]/)[1]
const pages = [...list.matchAll(/'([^']*)'/g)].map((m) => m[1])
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {})
const failures = []
let checked = 0

/** What runs past the edge of the screen: the outermost elements only, so one mistake is one line. */
const overflowing = () => {
  const edge = document.documentElement.clientWidth
  const out = []
  const name = (el) => `<${el.tagName.toLowerCase()}> "${(el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40)}" (${String(el.getAttribute('class') ?? '').split(/\s+/).slice(0, 6).join(' ')})`
  const visit = (el) => {
    const cs = getComputedStyle(el)
    if (cs.display === 'none' || cs.visibility === 'hidden') return
    if (cs.position === 'absolute' || cs.position === 'fixed' || cs.transform !== 'none' || cs.translate !== 'none' || cs.textOverflow === 'ellipsis') return
    if (cs.display !== 'contents') {
      const r = el.getBoundingClientRect()
      const past = Math.max(r.right - edge, -r.left)
      if (r.width > 0 && r.height > 0 && past > 1) { out.push(`${name(el)} by ${Math.round(past)} px`); return }
    }
    if (el instanceof SVGElement || el.tagName === 'IFRAME') return
    if (/auto|scroll/.test(cs.overflowX) && el.scrollWidth > el.clientWidth) return
    // Text can run out of a box that fits.
    for (const n of el.childNodes) {
      if (n.nodeType !== 3 || !n.data.trim()) continue
      const range = document.createRange()
      range.selectNodeContents(n)
      const r = range.getBoundingClientRect()
      const past = Math.max(r.right - edge, -r.left)
      if (r.width > 0 && past > 1) { out.push(`the text of ${name(el)} by ${Math.round(past)} px`); return }
    }
    for (const c of el.children) visit(c)
  }
  visit(document.body)
  for (const grid of document.querySelectorAll('table[role="grid"]')) {
    const box = grid.parentElement.parentElement.getBoundingClientRect(), r = grid.getBoundingClientRect()
    if (r.width > 0 && r.right - box.right > 1) out.push(`a calendar runs out of its box by ${Math.round(r.right - box.right)} px`)
  }
  return out
}

/** Each element's own text and the names it gives to screen readers, outside code samples. */
const texts = () => [...document.body.querySelectorAll('*')].filter((el) => !el.closest('script, style, code, pre, kbd, samp')).flatMap((el) => [
  [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join('').trim(),
  ...['aria-label', 'aria-valuetext', 'title', 'placeholder', 'alt'].map((a) => el.getAttribute(a) ?? ''),
]).filter(Boolean)

const settle = (page) => page.waitForTimeout(150)

for (const lang of ['en', 'es']) {
  const page = await browser.newPage({ viewport: { width: 360, height: 800 }, reducedMotion: 'reduce' })
  for (const id of pages) {
    await page.goto(`${ORIGIN}/${lang}/${id}`, { waitUntil: 'networkidle' })
    for (const width of [360, 390]) {
      await page.setViewportSize({ width, height: 800 })
      await settle(page) // charts measure their column again
      checked++
      for (const what of await page.evaluate(overflowing)) failures.push(`/${lang}/${id} at ${width} px: ${what}`)
    }
    if (lang === 'es') {
      checked++
      for (const text of await page.evaluate(texts)) {
        for (const n of englishFigures(text)) failures.push(`/es/${id}: "${text.slice(0, 70)}" writes ${n} the English way`)
        if (isEnglishLabel(text)) failures.push(`/es/${id}: "${text}" is still in English; take it from the PanceProvider labels`)
        if (isBroken(text)) failures.push(`/es/${id}: "${text.slice(0, 70)}" is not a text`)
      }
    }
  }
  await page.close()

  const home = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  await home.goto(`${ORIGIN}/${lang}`, { waitUntil: 'networkidle' })
  for (const density of ['default', 'compact', 'comfortable']) {
    await home.evaluate((d) => { if (d === 'default') delete document.documentElement.dataset.density; else document.documentElement.dataset.density = d }, density)
    for (let width = 1280; width <= 1920; width += 32) for (const w of [width, width + 4]) {
      await home.setViewportSize({ width: w, height: 800 })
      const cut = await home.evaluate(() => {
        const box = document.querySelector('[data-pance-tagline]'), note = box?.querySelector('p')
        if (!box || !note) return 'the line is not there'
        if (getComputedStyle(note).display === 'none') return ''
        const b = box.getBoundingClientRect(), n = note.getBoundingClientRect()
        const whole = n.right <= b.right + 1 && n.left >= b.left - 1 && n.top >= b.top - 1 && n.bottom <= b.bottom + 1
        const away = n.top >= b.bottom - 1
        return whole || away ? '' : `cut by ${Math.round(Math.max(n.right - b.right, n.bottom - b.bottom))} px`
      })
      checked++
      if (cut) failures.push(`/${lang} at ${w} px (${density}): the line next to "Open source": ${cut}`)
    }
  }
  await home.close()
}
await browser.close()

if (failures.length) {
  console.log(failures.map((f) => `✗ ${f}`).join('\n'))
  console.log(`\n${failures.length} problem(s) in ${checked} checks`)
  process.exit(1)
}
console.log(`✓ Pages fit: ${checked} checks (${pages.length} pages in English and Spanish at 360 and 390 px, Spanish figures and names, home header from 1280 to 1920 px)`)
