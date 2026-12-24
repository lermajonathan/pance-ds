// Page structure of the page templates (DDR-DS-040): each template renders a whole page on its own,
// so it must read as one page to a screen reader. For every template preview this checks
//  - one main landmark, at the top level (not inside another landmark)
//  - at most one banner and one contentinfo, also at the top level
//  - every complementary, navigation, region and search landmark has a name, and two of the same kind never share one
//  - one h1, it comes first, and heading levels never skip (h2 → h4)
// and for every template page on the docs site, that the preview frame is named and the recipe code is there.
// Usage: pnpm build && pnpm preview --port 4173 &  node tests/page-structure.mjs [baseUrl]
import { chromium } from 'playwright'

const BASE = process.argv.slice(2).find((a) => a.startsWith('http')) ?? 'http://localhost:4173/en'
const TEMPLATES = ['dashboard', 'list', 'detail', 'settings', 'create', 'sign-in']
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {})
const failures = []
let checked = 0
const fail = (where, what) => failures.push(`${where}: ${what}`)

for (const vp of [{ name: 'desktop', width: 1440, height: 900 }, { name: 'mobile', width: 390, height: 844 }]) {
  const page = await browser.newPage({ viewport: vp })
  for (const id of TEMPLATES) {
    const where = `${vp.name} preview/${id}`
    await page.goto(`${BASE}/preview/${id}`, { waitUntil: 'networkidle' })
    const r = await page.evaluate(() => {
      const ROLE = { MAIN: 'main', NAV: 'navigation', ASIDE: 'complementary', SEARCH: 'search' }
      const roleOf = (el) => {
        const explicit = el.getAttribute('role')
        if (explicit) return explicit
        if (el.tagName === 'HEADER' || el.tagName === 'FOOTER') {
          // header/footer are banner/contentinfo only outside sectioning content and main
          if (el.parentElement?.closest('article, aside, main, nav, section')) return null
          return el.tagName === 'HEADER' ? 'banner' : 'contentinfo'
        }
        if (el.tagName === 'SECTION') return el.hasAttribute('aria-label') || el.hasAttribute('aria-labelledby') ? 'region' : null
        if (el.tagName === 'FORM') return el.hasAttribute('aria-label') || el.hasAttribute('aria-labelledby') ? 'form' : null
        return ROLE[el.tagName] ?? null
      }
      const nameOf = (el) => {
        const ids = el.getAttribute('aria-labelledby')
        if (ids) return ids.split(/\s+/).map((i) => document.getElementById(i)?.textContent?.trim() ?? '').join(' ').trim()
        return (el.getAttribute('aria-label') ?? '').trim()
      }
      const LANDMARKS = new Set(['main', 'banner', 'contentinfo', 'navigation', 'complementary', 'region', 'search', 'form'])
      const visible = (el) => !el.closest('[hidden], [aria-hidden="true"]') && getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden'
      const landmarks = [...document.querySelectorAll('header, footer, main, nav, aside, section, form, [role]')]
        .filter(visible)
        .map((el) => ({ el, role: roleOf(el) }))
        .filter((l) => LANDMARKS.has(l.role))
        .map((l) => ({ role: l.role, name: nameOf(l.el), nested: !!l.el.parentElement?.closest('header, footer, main, nav, aside, [role="main"], [role="banner"], [role="contentinfo"], [role="navigation"], [role="complementary"]') }))
      const headings = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6, [role="heading"]')].filter(visible)
        .map((h) => ({ level: Number(h.getAttribute('aria-level') ?? h.tagName.slice(1)), text: h.textContent.trim().slice(0, 40) }))
      return { landmarks, headings, title: document.title }
    })
    checked++
    const by = (role) => r.landmarks.filter((l) => l.role === role)
    if (by('main').length !== 1) fail(where, `${by('main').length} main landmarks (want 1)`)
    for (const role of ['main', 'banner', 'contentinfo']) {
      if (role !== 'main' && by(role).length > 1) fail(where, `${by(role).length} ${role} landmarks (want at most 1)`)
      if (by(role).some((l) => l.nested)) fail(where, `${role} is inside another landmark`)
    }
    for (const role of ['complementary', 'navigation', 'region', 'search', 'form']) {
      const ls = by(role)
      if (role === 'complementary' && ls.some((l) => !l.name)) fail(where, 'a complementary landmark has no name')
      if (ls.length > 1 && ls.some((l) => !l.name)) fail(where, `${ls.length} ${role} landmarks, not all named`)
      const names = ls.map((l) => l.name).filter(Boolean)
      if (new Set(names).size !== names.length) fail(where, `two ${role} landmarks share a name`)
    }
    const h1 = r.headings.filter((h) => h.level === 1)
    if (h1.length !== 1) fail(where, `${h1.length} h1 headings (want 1)`)
    if (r.headings[0] && r.headings[0].level !== 1) fail(where, `the first heading is h${r.headings[0].level}, not h1`)
    r.headings.forEach((h, i) => { if (i && h.level > r.headings[i - 1].level + 1) fail(where, `heading "${h.text}" jumps from h${r.headings[i - 1].level} to h${h.level}`) })
  }
  await page.close()
}

// The docs page for each template: a named preview frame and the recipe to copy.
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
for (const id of TEMPLATES) {
  const where = `docs template-${id}`
  await page.goto(`${BASE}/template-${id}`, { waitUntil: 'networkidle' })
  const frame = page.locator(`iframe[src*="preview/${id}"]`)
  checked++
  if ((await frame.count()) !== 1) { fail(where, 'no preview frame for this template'); continue }
  if (!(await frame.getAttribute('title'))?.trim()) fail(where, 'the preview frame has no title')
  const code = await page.locator('[data-pance-recipe] code').first().textContent().catch(() => '')
  if (!code?.includes("from '@pance/react'")) fail(where, 'the recipe code does not import from @pance/react')
  if (!code?.includes('PageLayout')) fail(where, 'the recipe code does not use PageLayout')
}
await browser.close()

if (failures.length) {
  console.log(failures.map((f) => `✗ ${f}`).join('\n'))
  console.log(`\n${failures.length} page structure problem(s) in ${checked} pages`)
  process.exit(1)
}
console.log(`✓ Page structure: ${checked} pages (one main, one h1, no skipped headings, named landmarks)`)
