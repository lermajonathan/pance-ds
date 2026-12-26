// Keyboard + ARIA smoke tests for the WAI-ARIA patterns in src/components.
// Run against a built preview:  pnpm build && pnpm preview --port 4173  then  node tests/keyboard.mjs [baseUrl]
import { chromium } from 'playwright'

const BASE = process.argv[2] ?? 'http://localhost:4173/en'
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {})
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const results = []
const test = async (name, fn) => {
  try { await fn(); results.push(['✓', name]) } catch (e) { results.push(['✗', name, e.message.split('\n')[0]]) }
}
const assert = (c, msg) => { if (!c) throw new Error(msg) }
// Polls until fn() returns the expected value (CSS transitions, React state) or times out.
const settle = async (fn, expected, ms = 1500) => {
  let v
  for (const end = Date.now() + ms; Date.now() < end; await page.waitForTimeout(50)) if ((v = await fn()) === expected) return v
  return v
}
// Focus moves a tick after a key press; poll briefly instead of reading it once.
const settled = async (check, ms = 1500) => {
  const end = Date.now() + ms
  let last
  do { last = await active(); if (check(last)) return last; await page.waitForTimeout(50) } while (Date.now() < end)
  return last
}
const active = () => page.evaluate(() => {
  const a = document.activeElement
  return { role: a?.getAttribute('role'), tag: a?.tagName, id: a?.id, text: a?.textContent?.trim().slice(0, 40), inDialog: !!a?.closest('[role="dialog"]') }
})

await page.goto(`${BASE}/overlays`, { waitUntil: 'networkidle' })

await test('SkipLink: the first Tab shows it, Enter moves focus to the main content', async () => {
  await page.evaluate(() => { document.activeElement?.blur(); window.scrollTo(0, 0) })
  await page.locator('body').focus()
  await page.keyboard.press('Tab')
  const first = await active()
  assert(first.tag === 'A' && /skip to content|saltar al contenido/i.test(first.text ?? ''), `first Tab reached ${first.tag} "${first.text}", not the skip link`)
  const box = await page.evaluate(() => document.activeElement.getBoundingClientRect().width)
  assert(box > 40, 'the skip link is not visible when focused')
  await page.keyboard.press('Enter')
  const target = await settled((a) => a.tag === 'MAIN')
  assert(target.tag === 'MAIN', `Enter moved focus to ${target.tag}, not to main`)
})


const viewButton = () => page.locator('header').getByRole('button', { name: /^(view|vista)$/i })
const viewMenu = () => page.locator('[data-pance-view-menu]')

await test('View menu: density, brand, contrast and direction are laid out at once, the arrows change them and Escape gives focus back', async () => {
  const opener = viewButton()
  assert((await opener.count()) === 1, `the header shows ${await opener.count()} View buttons, not one`)
  await opener.focus()
  await page.keyboard.press('Enter')
  await viewMenu().waitFor({ timeout: 3000 })
  assert((await opener.getAttribute('aria-expanded')) === 'true', 'the button does not say that the menu is open')
  assert((await viewMenu().getByRole('radiogroup').count()) === 3 && (await viewMenu().getByRole('switch').count()) === 1, 'expected density, brand and direction groups and the contrast switch')
  const tip = () => opener.evaluate((el) => getComputedStyle(document.getElementById(el.getAttribute('aria-describedby'))).opacity)
  assert((await settle(tip, '0')) === '0', 'the tooltip shows on top of the open menu')
  const attr = (name) => () => page.evaluate((n) => document.documentElement.getAttribute(n), name)
  await viewMenu().getByRole('radio', { name: /^(default|normal)$/i }).focus()
  await page.keyboard.press('ArrowLeft')
  assert((await settle(attr('data-density'), 'compact')) === 'compact', 'ArrowLeft did not choose Compact')
  await viewMenu().getByRole('radio', { name: 'Aqua' }).focus()
  await page.keyboard.press('ArrowRight')
  assert((await settle(attr('data-brand'), 'indigo')) === 'indigo', 'ArrowRight did not choose Indigo')
  await viewMenu().getByRole('radio', { name: 'LTR' }).focus()
  await page.keyboard.press('ArrowRight')
  assert((await settle(attr('dir'), 'rtl')) === 'rtl', 'ArrowRight did not choose RTL')
  await page.keyboard.press('ArrowLeft')
  assert((await settle(attr('dir'), 'ltr')) === 'ltr', 'ArrowLeft did not go back to LTR')
  await page.keyboard.press('Escape')
  assert((await settle(() => viewMenu().count(), 0)) === 0, 'Escape did not close the menu')
  assert((await opener.evaluate((el) => el === document.activeElement)), 'focus did not go back to the View button')
  await page.evaluate(() => { for (const k of ['pance-density', 'pance-brand', 'pance-dir']) localStorage.removeItem(k) })
  await page.reload({ waitUntil: 'networkidle' })
})

await test('View menu: the More contrast switch sets data-contrast and remembers it', async () => {
  await viewButton().click()
  const sw = viewMenu().getByRole('switch', { name: /more contrast|más contraste/i })
  await sw.focus()
  const before = await page.evaluate(() => document.documentElement.getAttribute('data-contrast'))
  assert(before === null, `data-contrast is "${before}" before any choice; it should follow the system`)
  const contrastAttr = () => page.evaluate(() => document.documentElement.getAttribute('data-contrast'))
  await page.keyboard.press('Space')
  assert((await settle(contrastAttr, 'more')) === 'more', 'Space did not turn more contrast on')
  assert((await settle(() => sw.getAttribute('aria-checked'), 'true')) === 'true', 'the switch is not checked after turning more contrast on')
  await page.keyboard.press('Space')
  assert((await settle(contrastAttr, 'normal')) === 'normal', 'Space again did not set data-contrast="normal"')
  assert((await settle(() => sw.getAttribute('aria-checked'), 'false')) === 'false', 'the switch is still checked after turning more contrast off')
  await page.reload({ waitUntil: 'networkidle' })
  assert((await settle(contrastAttr, 'normal')) === 'normal', 'the contrast choice was not remembered after a reload')
  await page.evaluate(() => { localStorage.removeItem('pance-contrast'); document.documentElement.removeAttribute('data-contrast') })
})

await test('Modal: focus moves in, Tab is trapped, Escape closes and focus returns', async () => {
  const opener = page.locator('main button', { hasText: /delete|eliminar/i }).first()
  await opener.focus()
  await page.keyboard.press('Enter')
  await page.locator('[role="dialog"][aria-modal="true"]').first().waitFor()
  assert((await active()).inDialog, 'focus not inside dialog on open')
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press(i % 3 === 0 ? 'Shift+Tab' : 'Tab')
    assert((await active()).inDialog, `focus escaped the dialog after ${i + 1} Tab presses`)
  }
  await page.keyboard.press('Escape')
  assert((await settle(() => page.locator('[role="dialog"][aria-modal="true"]').count(), 0)) === 0, 'dialog still open after Escape')
  assert(await opener.evaluate((el) => el === document.activeElement), 'focus did not return to the opener')
})

await test('Modal: labelled by its title', async () => {
  const opener = page.locator('main button', { hasText: /delete|eliminar/i }).first()
  await opener.click()
  const dlg = page.locator('[role="dialog"][aria-modal="true"]').first()
  const labelledby = await dlg.getAttribute('aria-labelledby')
  assert(labelledby && (await page.locator(`[id="${labelledby}"]`).textContent())?.trim(), 'aria-labelledby missing or empty')
  await page.keyboard.press('Escape')
})

await test('DropdownMenu: ArrowDown opens on first item, arrows move, Escape returns focus', async () => {
  const trigger = page.locator('[aria-haspopup="menu"]').first()
  await trigger.focus()
  await page.keyboard.press('ArrowDown')
  await page.locator('[role="menu"]').first().waitFor()
  let a = await active()
  assert(a.role === 'menuitem', `expected menuitem focused, got ${a.role}`)
  const first = a.text
  await page.keyboard.press('ArrowDown')
  a = await settled((x) => x.role === 'menuitem' && x.text !== first)
  assert(a.role === 'menuitem' && a.text !== first, 'ArrowDown did not move to the next item')
  await page.keyboard.press('End')
  await settled((x) => x.text !== first)
  await page.keyboard.press('Home')
  assert((await settled((x) => x.text === first)).text === first, 'Home did not return to the first item')
  await page.keyboard.press('Escape')
  assert((await page.locator('[role="menu"]').count()) === 0, 'menu still open')
  assert(await trigger.evaluate((el) => el === document.activeElement || el.contains(document.activeElement)), 'focus not back on trigger')
})

await test('DropdownMenu: a pointer resting where the menu opens does not take focus from the keyboard; moving it does', async () => {
  const trigger = page.locator('main [aria-haspopup="menu"]').first()
  await trigger.focus()
  await page.keyboard.press('ArrowDown')
  const menu = page.locator('[role="menu"]').first()
  await menu.waitFor()
  const first = (await active()).text
  const box = await menu.getByRole('menuitem').last().boundingBox()
  const at = [box.x + box.width / 2, box.y + box.height / 2]
  await page.keyboard.press('Escape')
  await page.mouse.move(...at)
  await page.keyboard.press('ArrowDown')
  await menu.waitFor()
  await page.waitForTimeout(400)
  assert((await active()).text === first, `the pointer moved focus to "${(await active()).text}"`)
  await page.mouse.move(at[0] + 4, at[1])
  assert((await settled((x) => x.text !== first)).text !== first, 'moving the pointer over an action did not make it active')
  await page.keyboard.press('Escape')
  await page.mouse.move(0, 0)
})

await test('Tooltip: shows on keyboard focus and is referenced by aria-describedby', async () => {
  // The page's own example: the header holds tooltips too, some of them in the bar for narrow screens, hidden here.
  const el = page.locator('main .group\\/tt > [aria-describedby]').first()
  await el.focus()
  const id = await el.getAttribute('aria-describedby')
  const tip = page.locator(`[id="${id}"][role="tooltip"]`)
  const opacity = () => tip.evaluate((n) => getComputedStyle(n).opacity)
  const op = await settle(opacity, '1')
  assert(op === '1', `tooltip opacity ${op} on focus`)
  await page.keyboard.press('Escape')
  assert((await settle(opacity, '0')) === '0', 'Escape did not dismiss tooltip')
})

await page.goto(`${BASE}/forms`, { waitUntil: 'networkidle' })

await test('Select: listbox opens with Enter, arrows move active option, Enter selects', async () => {
  const btn = page.locator('button[aria-haspopup="listbox"]').first()
  const before = (await btn.textContent())?.trim()
  await btn.focus()
  await page.keyboard.press('Enter')
  const lb = page.locator('[role="listbox"]').first()
  await lb.waitFor()
  assert(await lb.evaluate((el) => el === document.activeElement), 'listbox not focused')
  const a1 = await lb.getAttribute('aria-activedescendant')
  await page.keyboard.press('ArrowDown')
  const a2 = await lb.getAttribute('aria-activedescendant')
  assert(a1 !== a2, 'aria-activedescendant did not move')
  await page.keyboard.press('Enter')
  assert((await page.locator('[role="listbox"]').count()) === 0, 'listbox still open')
  assert(await btn.evaluate((el) => el === document.activeElement), 'focus not returned to the select')
  assert((await btn.textContent())?.trim() !== before, 'value did not change')
})

await test('Field: label is programmatically associated with its control', async () => {
  const bad = await page.evaluate(() => [...document.querySelectorAll('main label[for]')].filter((l) => !document.getElementById(l.getAttribute('for'))).length)
  assert(bad === 0, `${bad} <label for> point at no element`)
})

await test('Password toggle is in the Tab order with aria-pressed', async () => {
  const t = page.locator('button[aria-pressed][aria-label*="assword"], button[aria-pressed][aria-label*="ontraseña"]').first()
  assert((await t.getAttribute('tabindex')) !== '-1', 'toggle removed from Tab order')
  await t.focus()
  await page.keyboard.press('Enter')
  assert((await t.getAttribute('aria-pressed')) === 'true', 'aria-pressed did not toggle')
})

await page.goto(`${BASE}/navigation`, { waitUntil: 'networkidle' })

await test('Tabs: roving tabindex, ArrowRight selects next, Home/End', async () => {
  const list = page.locator('[role="tablist"]').first()
  const tabs = list.locator('[role="tab"]')
  const inOrder = await tabs.evaluateAll((els) => els.filter((e) => e.tabIndex === 0).length)
  assert(inOrder === 1, `${inOrder} tabs in Tab order (expected 1)`)
  await list.locator('[aria-selected="true"]').focus()
  const start = (await active()).text
  await page.keyboard.press('ArrowRight')
  const a = await active()
  assert(a.role === 'tab' && a.text !== start, 'ArrowRight did not move focus')
  assert((await list.locator('[role="tab"]:focus').getAttribute('aria-selected')) === 'true', 'focused tab not selected')
  await page.keyboard.press('End')
  await page.keyboard.press('Home')
  const first = await list.locator('[role="tab"]:not([disabled])').first().textContent()
  assert((await active()).text === first?.trim().slice(0, 40), 'Home did not move to the first tab')
})

await test('Breadcrumb: last item has aria-current="page"', async () => {
  const n = await page.locator('nav[aria-label] [aria-current="page"]').count()
  assert(n > 0, 'no aria-current="page" found')
})

await test('Accordion: trigger exposes aria-expanded and controls a region', async () => {
  await page.goto(`${BASE}/content`, { waitUntil: 'networkidle' })
  const t = page.locator('h3 > button[aria-expanded]').first()
  await t.focus()
  const before = await t.getAttribute('aria-expanded')
  await page.keyboard.press('Enter')
  const after = await t.getAttribute('aria-expanded')
  assert(before !== after, 'aria-expanded did not change')
  if (after === 'true') {
    const region = page.locator(`[id="${await t.getAttribute('aria-controls')}"]`)
    assert((await region.getAttribute('role')) === 'region', 'controlled panel is not a labelled region')
  }
})

await page.goto(`${BASE}/selection`, { waitUntil: 'networkidle' })

await test('SegmentedControl / RadioGroup: one stop in Tab order, arrows select', async () => {
  const group = page.locator('main [role="radiogroup"]').first()
  const radios = group.locator('[role="radio"]')
  const stops = await radios.evaluateAll((els) => els.filter((e) => e.tabIndex === 0).length)
  assert(stops === 1, `${stops} radios in Tab order (expected 1)`)
  await group.locator('[aria-checked="true"]').focus()
  const start = (await active()).text
  await page.keyboard.press('ArrowRight')
  const now = await group.locator('[role="radio"]:focus')
  assert((await now.getAttribute('aria-checked')) === 'true' && (await active()).text !== start, 'arrow did not move selection')
})

await page.goto(`${BASE}/table`, { waitUntil: 'networkidle' })

await test('DataTable: sortable headers expose aria-sort and cycle with the keyboard', async () => {
  const th = page.locator('main table th[aria-sort]').first()
  assert((await th.getAttribute('aria-sort')) === 'none', 'unsorted column should be aria-sort="none"')
  const btn = th.locator('button')
  await btn.focus()
  await page.keyboard.press('Enter')
  assert((await settle(() => th.getAttribute('aria-sort'), 'ascending')) === 'ascending', 'first activation should sort ascending')
  await page.keyboard.press('Enter')
  assert((await settle(() => th.getAttribute('aria-sort'), 'descending')) === 'descending', 'second activation should sort descending')
})

await test('DataTable: row checkbox is named, toggles with Space and marks the row selected', async () => {
  const table = page.locator('main table').first()
  const box = table.locator('tbody [role="checkbox"]').first()
  assert(((await box.getAttribute('aria-label')) ?? '').length > 2, 'row checkbox has no accessible name')
  await box.focus()
  await page.keyboard.press('Space')
  assert((await settle(() => box.getAttribute('aria-checked'), 'true')) === 'true', 'Space did not check the row')
  assert((await box.locator('xpath=ancestor::tr').getAttribute('aria-selected')) === 'true', 'row is not aria-selected')
  const all = table.locator('thead [role="checkbox"]').first()
  assert((await all.getAttribute('aria-checked')) === 'mixed', 'select-all should be mixed when some rows are selected')
})

await test('Checkbox: a pointer click anywhere on the box toggles it on and off', async () => {
  const box = page.locator('main table').first().locator('tbody [role="checkbox"]').nth(1)
  const b = await box.boundingBox()
  for (const expected of ['true', 'false', 'true', 'false']) {
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2)
    assert((await settle(() => box.getAttribute('aria-checked'), expected)) === expected, `center click should leave the box ${expected}`)
  }
})

await test('Pagination: is a labelled navigation and marks the current page', async () => {
  const nav = page.locator('main nav[aria-label]').first()
  assert(await nav.locator('[aria-current="page"]').count() === 1, 'current page is not marked with aria-current')
})

await page.goto(`${BASE}/dataviz`, { waitUntil: 'networkidle' })

await test('Chart: arrow keys move through data points and announce the value', async () => {
  const group = page.locator('main figure [role="group"][tabindex="0"]').first()
  await group.focus()
  await page.keyboard.press('ArrowRight')
  const status = group.locator('xpath=following-sibling::*[@role="status"]').first()
  assert((await settle(async () => ((await status.textContent()) ?? '').trim().length > 0, true)) === true, 'no value announced after ArrowRight')
  await page.keyboard.press('Escape')
  assert((((await status.textContent()) ?? '').trim().length) === 0, 'Escape should clear the readout')
})

await test('Chart: "View as table" swaps the graphic for a real table', async () => {
  const fig = page.locator('main figure').first()
  await fig.getByRole('button', { name: /table|tabla/i }).click()
  assert((await fig.locator('table th[scope="row"]').count()) > 0, 'no data table rendered')
  assert((await fig.getByRole('button', { pressed: true }).count()) === 1, 'toggle should be aria-pressed')
})

await page.goto(`${BASE}/metrics`, { waitUntil: 'networkidle' })

await test('MetricCard: delta is spoken, including whether it is better or worse', async () => {
  const spoken = await page.locator('main article .sr-only').allTextContents()
  assert(spoken.some((t) => /(up|sube).+(better|mejor)/i.test(t)), 'no "up … better" announcement')
  assert(spoken.some((t) => /(up|sube).+(worse|peor)/i.test(t)), 'no "up … worse" announcement (error-rate style metric)')
})

await test('MetricCard: sparkline is an image with a text alternative; loading card is aria-busy', async () => {
  const unnamed = await page.locator('main svg[role="img"]:not([aria-label])').count()
  assert(unnamed === 0, `${unnamed} sparkline(s) without an accessible name`)
  assert((await page.locator('main article[aria-busy="true"]').count()) >= 1, 'loading metric card is not aria-busy')
})


/* ── Date pickers ── */
await page.goto(`${BASE}/forms`, { waitUntil: 'networkidle' })
const dateTrigger = () => page.getByRole('button', { name: /^Delivery date/ })
const dayLabel = async () => page.evaluate(() => document.activeElement?.getAttribute('aria-label'))

await test('DatePicker: Enter opens a dialog with focus on the selected day, Escape returns focus', async () => {
  await dateTrigger().scrollIntoViewIfNeeded()
  await dateTrigger().focus()
  await page.keyboard.press('Enter')
  await page.locator('[role="dialog"] [role="grid"]').first().waitFor()
  assert((await dayLabel())?.includes('October 15, 2026'), `focus not on the selected day: ${await dayLabel()}`)
  assert((await dateTrigger().getAttribute('aria-expanded')) === 'true', 'aria-expanded not true')
  await page.keyboard.press('Escape')
  assert((await settle(() => page.locator('[role="dialog"] [role="grid"]').count(), 0)) === 0, 'calendar still open')
  assert(await dateTrigger().evaluate((el) => el === document.activeElement), 'focus did not return to the trigger')
})

await test('Calendar: arrows, Home/End, PageDown move focus; Enter selects, closes and names the value', async () => {
  await dateTrigger().focus()
  await page.keyboard.press('Enter')
  await page.locator('[role="grid"]').first().waitFor()
  await page.keyboard.press('ArrowRight'); assert((await dayLabel())?.includes('October 16'), `ArrowRight → ${await dayLabel()}`)
  await page.keyboard.press('ArrowDown'); assert((await dayLabel())?.includes('October 23'), `ArrowDown → ${await dayLabel()}`)
  await page.keyboard.press('Home'); assert((await dayLabel())?.includes('Sunday, October 18'), `Home → ${await dayLabel()}`)
  await page.keyboard.press('End'); assert((await dayLabel())?.includes('Saturday, October 24'), `End → ${await dayLabel()}`)
  await page.keyboard.press('PageDown'); assert((await dayLabel())?.includes('November 24'), `PageDown → ${await dayLabel()}`)
  assert((await page.locator('[role="dialog"] [role="grid"] [tabindex="0"]').count()) === 1, 'roving tabindex must leave exactly one tab stop')
  await page.keyboard.press('Enter')
  assert((await settle(() => page.locator('[role="dialog"] [role="grid"]').count(), 0)) === 0, 'calendar did not close after selecting')
  assert(await page.getByRole('button', { name: /^Delivery date.*Nov 24, 2026/ }).count(), 'accessible name must carry the label and the chosen value')
  assert(await dateTrigger().evaluate((el) => el === document.activeElement), 'focus did not return to the trigger')
})

await test('Calendar: today is aria-current, weekday headers are abbreviations, disabled days refuse selection', async () => {
  const inline = page.locator('section', { hasText: 'Inline calendar' }).locator('[role="grid"]').first()
  assert((await inline.locator('th[abbr]').count()) === 7, 'expected 7 weekday headers with abbr')
  const cur = inline.locator('[aria-current="date"]')
  assert((await cur.count()) === 1, 'expected one aria-current="date"')
  const disabled = inline.locator('button[aria-disabled="true"]').first()
  assert(await disabled.count(), 'expected past days to be aria-disabled')
  await disabled.click({ force: true })
  assert((await inline.locator('td[aria-selected="true"]').count()) === 0, 'a disabled day became selected')
})

await test('DateRangePicker: two picks make a range, band cells are aria-selected, start/end are announced', async () => {
  const trig = page.getByRole('button', { name: /^Report period/ })
  await trig.focus()
  await page.keyboard.press('Enter')
  const grid = page.locator('[role="dialog"] [role="grid"]').first()
  await grid.waitFor()
  // Scoped to the open dialog: the Forms page also has "Clear search" buttons.
  await page.locator('[role="dialog"]').getByRole('button', { name: /Clear/ }).click()
  await trig.focus(); await page.keyboard.press('Enter'); await grid.waitFor()
  await page.locator('[role="dialog"] button[data-date$="-06"]').first().click()
  await page.locator('[role="dialog"] button[data-date$="-09"]').first().click()
  assert((await settle(() => page.locator('[role="dialog"] [role="grid"]').count(), 0)) === 0, 'range picker did not close after the second pick')
  assert(await page.getByRole('button', { name: /^Report period.* to / }).count(), 'accessible name must carry the label and the range')
  await trig.focus(); await page.keyboard.press('Enter'); await grid.waitFor()
  assert((await page.locator('[role="dialog"] td[aria-selected="true"]').count()) === 4, 'expected 4 selected cells for a 4-day range')
  assert((await page.locator('[role="dialog"] button[aria-label$="start of range"]').count()) === 1, 'start of range not announced')
  assert((await page.locator('[role="dialog"] button[aria-label$="end of range"]').count()) === 1, 'end of range not announced')
  await page.keyboard.press('Escape')
})

/* ── Theme, Spinner, EmptyState, Link ── */
await page.goto(`${BASE}/feedback`, { waitUntil: 'networkidle' })
await page.evaluate(() => localStorage.removeItem('pance-theme'))
await page.reload({ waitUntil: 'networkidle' })

await test('ThemeToggle: radio group, arrows select, <html data-theme> follows and the choice survives a reload', async () => {
  const group = page.getByRole('radiogroup', { name: 'Theme' })
  assert((await group.getByRole('radio').count()) === 3, 'expected Light, Dark and System')
  await group.getByRole('radio', { name: 'Light' }).click()
  assert((await page.locator('html').getAttribute('data-theme')) === 'light', 'light not applied')
  await page.keyboard.press('ArrowRight')
  assert((await settle(() => page.locator('html').getAttribute('data-theme'), 'dark')) === 'dark', 'ArrowRight did not switch to dark')
  assert((await group.getByRole('radio', { name: 'Dark' }).getAttribute('aria-checked')) === 'true', 'Dark not checked')
  await page.reload({ waitUntil: 'networkidle' })
  assert((await page.locator('html').getAttribute('data-theme')) === 'dark', 'dark did not survive the reload')
  await page.getByRole('radiogroup', { name: 'Theme' }).getByRole('radio', { name: 'Light' }).click()
})

await test('Spinner is a named status; EmptyState uses a real heading', async () => {
  const sp = page.getByRole('status').filter({ hasText: 'Syncing streams' })
  assert(await sp.count(), 'spinner status with its label not found')
  assert(await page.getByRole('heading', { name: 'No streams match your search' }).count(), 'empty state heading missing')
})

await page.goto(`${BASE}/navigation`, { waitUntil: 'networkidle' })
await test('Link: external links open safely and say so', async () => {
  const l = page.locator('a[target="_blank"]', { hasText: 'operational limits' }).first()
  const any = await page.locator('a[target="_blank"][rel~="noopener"]').count()
  assert(any > 0, 'no external link with rel=noopener found')
  assert(/opens in a new tab/.test((await page.locator('a[target="_blank"] .sr-only').first().textContent()) ?? ''), 'external link does not announce the new tab')
  void l
})

await page.goto(`${BASE}/table`, { waitUntil: 'networkidle' })

await test('DataTable: expand button toggles aria-expanded, controls the detail row and is named by the row', async () => {
  const btn = page.locator('main table tbody button[aria-expanded]').first()
  assert(((await btn.getAttribute('aria-label')) ?? '').length > 4, 'expand button has no accessible name')
  assert((await btn.getAttribute('aria-expanded')) === 'false', 'row should start collapsed')
  await btn.focus()
  await page.keyboard.press('Enter')
  assert((await settle(() => btn.getAttribute('aria-expanded'), 'true')) === 'true', 'Enter did not expand')
  const id = await btn.getAttribute('aria-controls')
  assert(id && (await page.locator(`[id="${id}"]`).count()) === 1, 'aria-controls does not point at the detail row')
  await page.keyboard.press('Space')
  assert((await settle(() => btn.getAttribute('aria-expanded'), 'false')) === 'false', 'Space did not collapse')
})

await test('DataTable: Columns popover hides and shows a column; the first column stays', async () => {
  const table = page.locator('main section', { has: page.getByRole('button', { name: /^columns$|^columnas$/i }) }).first()
  const trigger = table.getByRole('button', { name: /^columns$|^columnas$/i })
  const headers = () => table.locator('table thead th').count()
  const before = await headers()
  await trigger.focus()
  await page.keyboard.press('Enter')
  const dlg = page.locator('[role="dialog"]').first()
  await dlg.waitFor()
  const boxes = dlg.locator('[role="checkbox"]')
  const n = await boxes.count()
  assert(n === before - (await table.locator('thead [role="checkbox"]').count()) - 1, `expected one checkbox per hideable column, got ${n}`)
  await boxes.first().focus()
  await page.keyboard.press('Space')
  assert((await settle(headers, before - 1)) === before - 1, 'column was not hidden')
  await page.keyboard.press('Space')
  assert((await settle(headers, before)) === before, 'column was not restored')
  await page.keyboard.press('Escape')
  assert(await trigger.evaluate((el) => el === document.activeElement), 'focus did not return to the Columns button')
})

await page.goto(`${BASE}/dataviz`, { waitUntil: 'networkidle' })

await test('ScatterChart: arrows move between points and read out both values with the point name', async () => {
  const fig = page.locator('main figure', { hasText: /latency vs|latencia vs|latencia frente/i }).first()
  const group = fig.locator('[role="group"][tabindex="0"]').first()
  await group.focus()
  await page.keyboard.press('End')
  const status = fig.locator('[role="status"]').first()
  const text = async () => ((await status.textContent()) ?? '').trim()
  assert((await settle(async () => (await text()).length > 8, true)) === true, 'no readout after End')
  const first = await text()
  await page.keyboard.press('ArrowLeft')
  assert((await settle(async () => (await text()) !== first, true)) === true, 'ArrowLeft did not change the readout')
})

await test('Meter: role="meter" exposes value, range and a status that is not only colour', async () => {
  const meters = page.locator('main [role="meter"]')
  assert((await meters.count()) >= 6, 'meters not found')
  const danger = meters.filter({ has: page.locator('xpath=.') }).nth(2)
  const now = await danger.getAttribute('aria-valuenow'), max = await danger.getAttribute('aria-valuemax')
  assert(now !== null && max !== null && Number(max) > Number(now) - 1, 'meter lacks aria-valuenow/aria-valuemax')
  assert(/crit|crític/i.test((await danger.getAttribute('aria-valuetext')) ?? ''), 'danger meter should say so in aria-valuetext')
})

await page.goto(`${BASE}/overlays`, { waitUntil: 'networkidle' })

await test('ConfirmDialog: the confirm button stays disabled until the phrase is typed', async () => {
  await page.locator('main button', { hasText: /delete|eliminar/i }).first().click()
  const dlg = page.locator('[role="dialog"][aria-modal="true"]').first()
  await dlg.waitFor()
  const confirm = dlg.getByRole('button', { name: /delete stream|eliminar stream/i })
  assert(await confirm.isDisabled(), 'confirm should start disabled')
  const input = dlg.getByRole('textbox')
  assert(((await input.getAttribute('aria-labelledby')) ?? (await dlg.locator('label').count())) !== 0, 'phrase input has no label')
  await input.fill('checkout-event')
  assert(await confirm.isDisabled(), 'a partial phrase must not enable confirm')
  await input.fill('checkout-events')
  assert(await confirm.isEnabled(), 'the exact phrase should enable confirm')
  await page.keyboard.press('Escape')
  assert((await settle(() => page.locator('[role="dialog"][aria-modal="true"]').count(), 0)) === 0, 'dialog did not close')
})

await test('NotificationCenter: bell names the unread count, mark-as-read and dismiss are named buttons, Escape returns focus', async () => {
  const bell = page.locator('main button[aria-label*="unread" i], main button[aria-label*="sin leer" i]').first()
  const label = (await bell.getAttribute('aria-label')) ?? ''
  assert(/\d/.test(label), `bell label should include the unread count, got "${label}"`)
  await bell.focus()
  await page.keyboard.press('Enter')
  const dlg = page.locator('[role="dialog"]').first()
  await dlg.waitFor()
  const mark = dlg.getByRole('button', { name: /mark "[^"]+" as read|marcar «[^»]+» como leída/i }).first()
  assert((await mark.count()) === 1, 'no named mark-as-read button')
  const before = await dlg.getByRole('button', { name: /mark "[^"]+" as read|marcar «[^»]+» como leída/i }).count()
  await mark.click()
  assert((await settle(() => dlg.getByRole('button', { name: /mark "[^"]+" as read|marcar «[^»]+» como leída/i }).count(), before - 1)) === before - 1, 'marking one as read did not remove its button')
  await page.keyboard.press('Escape')
  assert((await settle(() => page.locator('[role="dialog"]:not([aria-modal])').count(), 0)) === 0, 'panel did not close')
})

await test('Toast: the Undo action is a button that dismisses the toast and runs', async () => {
  await page.locator('main button', { hasText: /^undo$|^deshacer$/i }).first().click()
  const toast = page.locator('[role="status"]', { hasText: /moved to trash|movido a la papelera/i }).first()
  await toast.waitFor()
  await toast.getByRole('button', { name: /^undo$|^deshacer$/i }).click()
  assert((await page.locator('[role="status"]', { hasText: /restored|restaurado/i }).count()) >= 1, 'undo did not run')
  assert((await settle(() => page.locator('[role="status"]', { hasText: /moved to trash|movido a la papelera/i }).count(), 0)) === 0, 'toast was not dismissed')
})

await test('Avatar: a photo that fails to load falls back to the initials', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const p = await ctx.newPage()
  await p.route(/\/img\/av-/, (r) => r.fulfill({ status: 404, body: '' }))
  await p.goto(`${BASE}/badges`, { waitUntil: 'networkidle' })
  const broken = await p.locator('main img[src*="/img/av-"]').count()
  const initials = await p.locator('main [role="img"]', { hasText: /^[A-Z]{1,2}$/ }).count()
  await ctx.close()
  assert(broken === 0, `${broken} broken avatar images are still shown`)
  assert(initials > 0, 'no initials rendered in place of the photos')
})

await test('Popover: a panel that would overflow shifts back inside the viewport', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  const p = await ctx.newPage()
  await p.goto(`${BASE}/overlays`, { waitUntil: 'networkidle' })
  const bell = p.locator('main button[aria-haspopup="dialog"][aria-label*="otific"]').first()
  await bell.scrollIntoViewIfNeeded()
  await bell.click()
  const box = await p.locator('main [role="dialog"]').first().boundingBox()
  await ctx.close()
  assert(box && box.x >= 0 && box.x + box.width <= 390, `panel spans ${box?.x}..${(box?.x ?? 0) + (box?.width ?? 0)} in a 390 px viewport`)
})

await test('NumberField: spinbutton role, arrows, PageUp, Home/End, typing and clamping', async () => {
  await page.goto(`${BASE}/forms`, { waitUntil: 'networkidle' })
  const field = page.locator('main [role="spinbutton"]').first()
  await field.scrollIntoViewIfNeeded()
  assert(await field.count() === 1, 'no role="spinbutton" on the forms page')
  const name = await field.evaluate((el) => el.getAttribute('aria-label') || document.querySelector(`label[for="${el.id}"]`)?.textContent || '')
  assert(name.trim(), 'the spinbutton has no accessible name')
  const min = Number(await field.getAttribute('aria-valuemin'))
  const max = Number(await field.getAttribute('aria-valuemax'))
  assert(Number.isFinite(min) && Number.isFinite(max) && max > min, `aria-valuemin/max missing (${min}, ${max})`)
  const now = async () => Number(await field.getAttribute('aria-valuenow'))
  await field.focus()
  await field.fill(String(min + 2)); await page.keyboard.press('Enter')
  assert((await now()) === min + 2, `Enter did not commit ${min + 2}`)
  await page.keyboard.press('ArrowUp')
  assert((await now()) === min + 3, 'ArrowUp did not add one step')
  await page.keyboard.press('ArrowDown')
  assert((await now()) === min + 2, 'ArrowDown did not remove one step')
  await page.keyboard.press('Home')
  assert((await now()) === min, 'Home did not go to min')
  await page.keyboard.press('ArrowDown')
  assert((await now()) === min, 'ArrowDown went below min')
  await page.keyboard.press('End')
  assert((await now()) === max, 'End did not go to max')
  await page.keyboard.press('ArrowUp')
  assert((await now()) === max, 'ArrowUp went above max')
  await page.keyboard.press('PageDown')
  assert((await now()) < max - 1, 'PageDown did not move by a large step')
  await field.fill(String(max + 500)); await page.keyboard.press('Tab')
  assert((await now()) === max, 'a typed value above max was not clamped on blur')
  await field.focus()
  await page.keyboard.type('abc')
  assert(!/[a-z]/i.test(await field.inputValue()), 'letters were accepted')
})

await test('NumberField: − and + buttons are named, outside the Tab order and keep focus in the field', async () => {
  const field = page.locator('main [role="spinbutton"]').first()
  const wrap = field.locator('xpath=..')
  const buttons = wrap.locator('button')
  assert(await buttons.count() === 2, `expected 2 stepper buttons, found ${await buttons.count()}`)
  for (const i of [0, 1]) {
    const b = buttons.nth(i)
    assert((await b.getAttribute('aria-label'))?.trim(), `stepper button ${i + 1} has no accessible name`)
    assert((await b.getAttribute('tabindex')) === '-1', `stepper button ${i + 1} is in the Tab order`)
  }
  await field.focus()
  await page.keyboard.press('Home')
  const before = Number(await field.getAttribute('aria-valuenow'))
  await buttons.nth(1).click()
  assert(Number(await field.getAttribute('aria-valuenow')) > before, '+ did not increase the value')
  assert(await field.evaluate((el) => el === document.activeElement), 'focus left the field after pressing +')
  await page.keyboard.press('Home')
  assert(await buttons.nth(0).isDisabled(), '− is not disabled at min')
})

await test('TimeField: spinbutton, the arrows change the segment under the caret, Home/End, typing and clamping', async () => {
  await page.goto(`${BASE}/forms`, { waitUntil: 'networkidle' })
  const field = page.locator('main [data-time-field]').first()
  await field.scrollIntoViewIfNeeded()
  assert(await field.count() === 1, 'no TimeField on the forms page')
  assert((await field.getAttribute('role')) === 'spinbutton', 'the time field is not a spinbutton')
  const name = await field.evaluate((el) => el.getAttribute('aria-label') || document.querySelector(`label[for="${el.id}"]`)?.textContent || '')
  assert(name.trim(), 'the time field has no accessible name')
  const min = Number(await field.getAttribute('aria-valuemin'))
  const max = Number(await field.getAttribute('aria-valuemax'))
  assert(Number.isFinite(min) && Number.isFinite(max) && max > min, `aria-valuemin/max missing (${min}, ${max})`)
  const now = async () => Number(await field.getAttribute('aria-valuenow'))
  const caret = (n) => field.evaluate((el, at) => el.setSelectionRange(at, at), n)
  await field.focus()
  await page.keyboard.press('Home')
  assert((await now()) === min, 'Home did not go to min')
  assert(/\d/.test((await field.getAttribute('aria-valuetext')) ?? ''), 'aria-valuetext is empty')
  await caret(0); await page.keyboard.press('ArrowDown')
  assert((await now()) === min, 'ArrowDown on the hour went below min')
  await caret(3); await page.keyboard.press('ArrowUp')
  assert((await now()) > min && (await now()) < min + 60, 'ArrowUp on the minutes did not add a minute step')
  await caret(0); await page.keyboard.press('ArrowUp')
  assert((await now()) >= min + 60, 'ArrowUp on the hour did not add an hour')
  await page.keyboard.press('Home'); await page.keyboard.press('PageUp')
  assert((await now()) === min + 60, 'PageUp did not add an hour')
  await page.keyboard.press('End')
  assert((await now()) === max, 'End did not go to max')
  await caret(0); await page.keyboard.press('ArrowUp')
  assert((await now()) === max, 'ArrowUp on the hour went above max')
  await field.fill('2:15 pm'); await page.keyboard.press('Enter')
  assert((await now()) === 14 * 60 + 15, 'Enter did not commit 2:15 pm')
  await field.fill('11:59 pm'); await page.keyboard.press('Tab')
  assert((await now()) === max, 'a typed time above max was not clamped on blur')
  await field.focus()
  await page.keyboard.type('xyz')
  assert(!/[xyz]/i.test(await field.inputValue()), 'letters were accepted')
  await page.keyboard.press('Home')
  const text = await field.inputValue()
  if (/[ap]\.?\s?m/i.test(text)) {
    await caret(text.length); await page.keyboard.press('ArrowUp')
    assert((await now()) === min + 720, 'ArrowUp on AM/PM did not move by twelve hours')
  }
})

// CommandPalette (DDR-DS-034): a modal dialog with a WAI-ARIA combobox and a grouped listbox.
const palette = () => page.locator('[role="dialog"][aria-modal="true"]').filter({ has: page.locator('[role="combobox"]') })
const changed = async (fn, from, ms = 1500) => {
  let v
  for (const end = Date.now() + ms; Date.now() < end; await page.waitForTimeout(50)) if ((v = await fn()) !== from) return v
  return v
}

await test('CommandPalette: a named dialog whose search field controls a grouped listbox, with the first option active', async () => {
  await page.goto(`${BASE}/overlays`, { waitUntil: 'networkidle' })
  const opener = page.getByRole('button', { name: /open command palette|abrir la paleta de comandos/i }).first()
  assert(await opener.count() === 1, 'no command palette demo on the overlays page')
  await opener.scrollIntoViewIfNeeded()
  await opener.focus()
  await page.keyboard.press('Enter')
  const dialog = palette().first()
  await dialog.waitFor()
  const name = await dialog.evaluate((el) => el.getAttribute('aria-label') || document.getElementById(el.getAttribute('aria-labelledby') ?? '')?.textContent || '')
  assert(name.trim(), 'the dialog has no accessible name')
  const input = dialog.locator('[role="combobox"]')
  assert(await input.evaluate((el) => el === document.activeElement), 'focus is not on the search field when it opens')
  assert((await input.getAttribute('aria-expanded')) === 'true', 'the combobox is not aria-expanded')
  assert((await input.getAttribute('aria-autocomplete')) === 'list', 'the combobox does not say it filters a list')
  const fieldName = await input.evaluate((el) => el.getAttribute('aria-label') || document.getElementById(el.getAttribute('aria-labelledby') ?? '')?.textContent || '')
  assert(fieldName.trim(), 'the search field has no accessible name')
  const listId = await input.getAttribute('aria-controls')
  const list = page.locator(`[id="${listId}"][role="listbox"]`)
  assert(listId && await list.count() === 1, 'aria-controls does not point at a listbox')
  const groups = list.locator('[role="group"]')
  assert(await groups.count() >= 2, 'results are not in groups')
  const groupName = await groups.first().evaluate((el) => document.getElementById(el.getAttribute('aria-labelledby') ?? '')?.textContent ?? '')
  assert(groupName.trim(), 'the first group is not named by its heading')
  const first = await input.getAttribute('aria-activedescendant')
  const firstOption = list.locator('[role="option"]').first()
  assert(first && first === await firstOption.getAttribute('id'), 'the first option is not active when the palette opens')
  assert((await firstOption.getAttribute('aria-selected')) === 'true', 'the active option is not aria-selected')
  await page.keyboard.press('Escape')
  assert((await settle(() => palette().count(), 0)) === 0, 'Escape did not close the palette')
  assert(await opener.evaluate((el) => el === document.activeElement), 'focus did not return to the button that opened it')
})

await test('CommandPalette: arrows, Home and End move the active option without leaving the field; the active option scrolls into view', async () => {
  const opener = page.getByRole('button', { name: /open command palette|abrir la paleta de comandos/i }).first()
  await opener.focus()
  await page.keyboard.press('Enter')
  const input = palette().first().locator('[role="combobox"]')
  await input.waitFor()
  const activeId = () => input.getAttribute('aria-activedescendant')
  const options = page.locator(`[id="${await input.getAttribute('aria-controls')}"] [role="option"]:not([aria-disabled="true"])`)
  const ids = await options.evaluateAll((els) => els.map((el) => el.id))
  assert(ids.length >= 3, `the demo needs at least 3 enabled options, found ${ids.length}`)
  await page.keyboard.press('ArrowDown')
  assert((await changed(activeId, ids[0])) === ids[1], 'ArrowDown did not move to the next option')
  assert(await input.evaluate((el) => el === document.activeElement), 'focus left the search field')
  await page.keyboard.press('End')
  assert((await changed(activeId, ids[1])) === ids.at(-1), 'End did not move to the last option')
  const visible = await page.locator(`[id="${ids.at(-1)}"]`).evaluate((el) => {
    const r = el.getBoundingClientRect(), box = el.closest('[role="listbox"]').getBoundingClientRect()
    return r.top >= box.top - 1 && r.bottom <= box.bottom + 1
  })
  assert(visible, 'the last option is active but scrolled out of view')
  await page.keyboard.press('ArrowDown')
  assert((await changed(activeId, ids.at(-1))) === ids[0], 'ArrowDown on the last option did not wrap to the first')
  await page.keyboard.press('ArrowUp')
  assert((await changed(activeId, ids[0])) === ids.at(-1), 'ArrowUp on the first option did not wrap to the last')
  await page.keyboard.press('Home')
  assert((await changed(activeId, ids.at(-1))) === ids[0], 'Home did not move to the first option')
  await page.keyboard.press('Escape')
  await settle(() => palette().count(), 0)
})

await test('CommandPalette: typing filters, keeps the first match active and announces the count; no match says so', async () => {
  const opener = page.getByRole('button', { name: /open command palette|abrir la paleta de comandos/i }).first()
  await opener.focus()
  await page.keyboard.press('Enter')
  const dialog = palette().first()
  const input = dialog.locator('[role="combobox"]')
  await input.waitFor()
  const options = dialog.locator('[role="option"]')
  const all = await options.count()
  await page.keyboard.type('dark')
  const narrowed = await changed(() => options.count(), all)
  assert(narrowed > 0 && narrowed < all, `typing "dark" did not narrow ${all} options (now ${narrowed})`)
  const active = await input.getAttribute('aria-activedescendant')
  assert(active === await options.first().getAttribute('id'), 'the first match is not active after typing')
  assert(/dark|oscur/i.test(await options.first().textContent()), 'the first match does not contain "dark"')
  const status = dialog.locator('[role="status"]')
  assert(await status.count() === 1, 'there is no status region for the result count')
  const said = await settle(async () => ((await status.textContent()) ?? '').includes(String(narrowed)), true)
  assert(said === true, `the status does not announce the ${narrowed} results ("${await status.textContent()}")`)
  await input.fill('zzqx')
  assert((await settle(() => options.count(), 0)) === 0, 'a query with no match still shows options')
  assert(!(await input.getAttribute('aria-activedescendant')), 'aria-activedescendant points at nothing when there are no results')
  assert(/zzqx/.test(await status.textContent()), 'the status does not say that nothing matched the query')
  await page.keyboard.press('Escape')
  await settle(() => palette().count(), 0)
})

await test('CommandPalette: Enter runs the active option, closes and returns focus; disabled options are skipped', async () => {
  const opener = page.getByRole('button', { name: /open command palette|abrir la paleta de comandos/i }).first()
  await opener.focus()
  await page.keyboard.press('Enter')
  const dialog = palette().first()
  const input = dialog.locator('[role="combobox"]')
  await input.waitFor()
  const disabled = dialog.locator('[role="option"][aria-disabled="true"]')
  assert(await disabled.count() >= 1, 'the demo has no disabled option to check')
  const disabledId = await disabled.first().getAttribute('id')
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('ArrowDown')
    assert((await input.getAttribute('aria-activedescendant')) !== disabledId, 'the arrows landed on a disabled option')
  }
  await input.fill('dark')
  const label = (await dialog.locator('[role="option"]').first().textContent()).trim()
  await page.keyboard.press('Enter')
  assert((await settle(() => palette().count(), 0)) === 0, 'Enter did not close the palette')
  assert(await opener.evaluate((el) => el === document.activeElement), 'focus did not return to the opener after running a command')
  const result = page.locator('[data-command-result]').first()
  assert(/dark|oscur/i.test((await result.textContent()) ?? ''), `the demo did not run "${label}"`)
})

await test('CommandPalette: a shortcut is drawn as keys and spoken by name', async () => {
  const opener = page.getByRole('button', { name: /open command palette|abrir la paleta de comandos/i }).first()
  await opener.focus()
  await page.keyboard.press('Enter')
  const dialog = palette().first()
  await dialog.locator('[role="combobox"]').waitFor()
  const withKeys = dialog.locator('[role="option"]').filter({ has: page.locator('kbd') }).first()
  assert(await withKeys.count() === 1, 'no option in the demo shows a shortcut')
  assert(await withKeys.locator('kbd').first().evaluate((el) => !!el.closest('[aria-hidden="true"]')), 'the drawn keys are not hidden from screen readers')
  const spoken = await withKeys.evaluate((el) => el.textContent)
  assert(/command|control|comando/i.test(spoken), 'the shortcut is not spoken by name')
  await page.keyboard.press('Escape')
  await settle(() => palette().count(), 0)
})

await test('Docs site: the header button names its shortcut, and Ctrl+K opens the palette from any page and goes to the chosen page', async () => {
  await page.goto(`${BASE}/forms`, { waitUntil: 'networkidle' })
  const trigger = page.locator('header button[aria-haspopup="dialog"][aria-keyshortcuts]').first()
  assert(await trigger.count() === 1, 'the header has no search button with aria-keyshortcuts')
  assert(/control\+k/i.test(await trigger.getAttribute('aria-keyshortcuts')), 'the header button does not name Control+K on this platform')
  await page.evaluate(() => { document.activeElement?.blur() })
  await page.keyboard.press('Control+k')
  const dialog = palette().first()
  await dialog.waitFor({ timeout: 3000 })
  await page.keyboard.type('contrast')
  await settle(async () => /contrast/i.test((await dialog.locator('[role="option"]').first().textContent()) ?? ''), true)
  await page.keyboard.press('Enter')
  assert((await settle(() => palette().count(), 0)) === 0, 'Enter did not close the site palette')
  assert(await settle(() => /\/contrast$/.test(new URL(page.url()).pathname), true), `Enter did not go to the Contrast page (at ${page.url()})`)
  await page.keyboard.press('Control+k')
  await palette().first().waitFor({ timeout: 3000 })
  await page.keyboard.press('Control+k')
  assert((await settle(() => palette().count(), 0)) === 0, 'Ctrl+K again did not close the palette')
})

// TreeView (DDR-DS-035): the WAI-ARIA tree pattern with single selection and children loaded on demand.
const treeDemo = () => page.locator('main [role="tree"]').first()
const focusedItem = () => page.evaluate(() => {
  const a = document.activeElement
  return a?.getAttribute('role') === 'treeitem' ? { id: a.id, label: a.getAttribute('aria-label') || a.querySelector('[data-tree-label]')?.textContent?.trim(), expanded: a.getAttribute('aria-expanded'), level: a.getAttribute('aria-level') } : null
})
const treeItem = (label) => treeDemo().locator('[role="treeitem"]').filter({ has: page.locator(`[data-tree-label]:text-is("${label}")`) }).first()

await test('TreeView: a named tree with one Tab stop; branches say whether they are open and every node its level and position', async () => {
  await page.goto(`${BASE}/navigation`, { waitUntil: 'networkidle' })
  const tree = treeDemo()
  assert(await tree.count() === 1, 'no TreeView on the navigation page')
  await tree.scrollIntoViewIfNeeded()
  const name = await tree.evaluate((el) => el.getAttribute('aria-label') || document.getElementById(el.getAttribute('aria-labelledby') ?? '')?.textContent || '')
  assert(name.trim(), 'the tree has no accessible name')
  const items = tree.locator('[role="treeitem"]')
  assert(await items.count() >= 4, 'the demo tree shows fewer than 4 nodes')
  const stops = await items.evaluateAll((els) => els.filter((el) => el.tabIndex === 0).length)
  assert(stops === 1, `${stops} nodes are in the Tab order; the tree should have exactly one`)
  const attrs = await items.evaluateAll((els) => els.map((el) => ({ level: el.getAttribute('aria-level'), size: el.getAttribute('aria-setsize'), pos: el.getAttribute('aria-posinset'), expanded: el.getAttribute('aria-expanded'), branch: el.hasAttribute('data-tree-branch') })))
  assert(attrs.every((a) => a.level && a.size && a.pos), 'a node is missing aria-level, aria-setsize or aria-posinset')
  assert(attrs.every((a) => (a.branch ? a.expanded === 'true' || a.expanded === 'false' : a.expanded === null)), 'aria-expanded must be on branches only')
})

await test('TreeView: → opens a branch then enters it, ← goes back up and closes it, ↑ ↓ Home End move, and the Tab stop follows focus', async () => {
  const src = treeItem('src')
  await src.focus()
  assert((await src.getAttribute('aria-expanded')) === 'false', 'the src branch should start closed')
  await page.keyboard.press('ArrowRight')
  assert((await settle(() => src.getAttribute('aria-expanded'), 'true')) === 'true', '→ did not open the branch')
  assert((await focusedItem())?.label === 'src', '→ on a closed branch moved focus; it should stay')
  await page.keyboard.press('ArrowRight')
  assert((await settle(async () => (await focusedItem())?.level, '2')) === '2', '→ on an open branch did not move to its first child')
  assert(await page.evaluate(() => document.activeElement.tabIndex === 0), 'the focused node is not the Tab stop')
  await page.keyboard.press('ArrowLeft')
  assert((await settle(async () => (await focusedItem())?.label, 'src')) === 'src', '← on a child did not move to its parent')
  await page.keyboard.press('ArrowLeft')
  assert((await settle(() => src.getAttribute('aria-expanded'), 'false')) === 'false', '← on an open branch did not close it')
  await page.keyboard.press('ArrowDown')
  const next = await settle(async () => (await focusedItem())?.label, 'tokens')
  assert(next === 'tokens', `↓ did not move to the next node (focus on ${next})`)
  await page.keyboard.press('End')
  const last = await settle(async () => (await focusedItem())?.label, 'legacy')
  assert(last === 'legacy', `End did not move to the last node (focus on ${last})`)
  await page.keyboard.press('Home')
  assert((await settle(async () => (await focusedItem())?.label, 'src')) === 'src', 'Home did not go to the first node')
})

await test('TreeView: Enter chooses the focused node; a disabled node can be reached but not chosen', async () => {
  const docs = treeItem('docs')
  await docs.focus()
  await page.keyboard.press('Enter')
  assert((await settle(() => docs.getAttribute('aria-selected'), 'true')) === 'true', 'Enter did not choose the node')
  const chosen = await treeDemo().locator('[role="treeitem"][aria-selected="true"]').count()
  assert(chosen === 1, `${chosen} nodes are chosen; selection is single`)
  const disabled = treeDemo().locator('[role="treeitem"][aria-disabled="true"]').first()
  assert(await disabled.count() === 1, 'the demo has no disabled node')
  await disabled.focus()
  await page.keyboard.press('Enter')
  assert((await disabled.getAttribute('aria-selected')) !== 'true', 'a disabled node was chosen')
  assert((await docs.getAttribute('aria-selected')) === 'true', 'choosing a disabled node cleared the chosen one')
})

await test('TreeView: typing a letter jumps to the next node that starts with it', async () => {
  await treeItem('src').focus()
  await page.keyboard.press('d')
  const at = await settle(async () => (await focusedItem())?.label, 'docs')
  assert(at === 'docs', `typing "d" did not move to docs (focus on ${at})`)
})

await test('TreeView: a branch with children on demand is busy while it loads, then shows them under it', async () => {
  const tokens = treeItem('tokens')
  await tokens.focus()
  await page.keyboard.press('ArrowRight')
  assert((await settle(() => tokens.getAttribute('aria-expanded'), 'true')) === 'true', '→ did not open the branch that loads on demand')
  const busy = await settle(() => tokens.getAttribute('aria-busy'), 'true', 400)
  assert(busy === 'true', 'the branch is not aria-busy while its children load')
  const group = tokens.locator('[role="group"]')
  assert((await settle(() => group.locator('[role="treeitem"]').count().then((n) => n > 0), true, 3000)) === true, 'the loaded children never appeared under the branch')
  assert((await tokens.getAttribute('aria-busy')) !== 'true', 'the branch is still busy after its children loaded')
  assert((await settle(async () => (await focusedItem())?.label, 'tokens')) === 'tokens', 'loading moved focus away from the branch')
})

await test('TreeView: a branch whose children fail to load says so and offers a Retry button that loads them', async () => {
  const archive = treeItem('archive')
  await archive.focus()
  await page.keyboard.press('ArrowRight')
  const retry = archive.getByRole('button', { name: /retry|reintentar/i })
  assert((await settle(() => retry.count(), 1, 3000)) === 1, 'no Retry button after the children failed to load')
  const said = await archive.evaluate((el) => el.textContent)
  assert(/could not|no se pud/i.test(said), 'the branch does not say that its children could not load')
  await retry.focus()
  await page.keyboard.press('Enter')
  assert((await settle(() => archive.locator('[role="group"] [role="treeitem"]').count().then((n) => n > 0), true, 3000)) === true, 'Retry did not load the children')
})

await test('TreeView: * opens every closed branch at the same level', async () => {
  await page.goto(`${BASE}/navigation`, { waitUntil: 'networkidle' })
  const src = treeItem('src')
  await src.scrollIntoViewIfNeeded()
  await src.focus()
  await page.keyboard.press('*')
  assert((await settle(() => treeItem('docs').getAttribute('aria-expanded'), 'true')) === 'true', '* did not open the sibling branch docs')
  assert((await src.getAttribute('aria-expanded')) === 'true', '* did not open the branch it was pressed on')
})

// ContextMenu (DDR-DS-036): the shared WAI-ARIA menu, opened at the pointer or with Shift+F10, with every action
// also behind a visible More button.
const ctxRow = () => page.locator('[data-pance-context]').first()
const ctxMenu = () => page.locator('[role="menu"][data-pance-context-menu]')
const centerRow = async () => {
  await page.goto(`${BASE}/overlays`, { waitUntil: 'networkidle' })
  await ctxRow().evaluate((el) => el.scrollIntoView({ block: 'center' }))
  return ctxRow()
}

await test('ContextMenu: a right-click opens a named menu at the pointer with focus on the first action; Escape returns focus', async () => {
  const row = await centerRow()
  const b = await row.boundingBox()
  const x = b.x + 60, y = b.y + b.height / 2
  await page.mouse.click(x, y, { button: 'right' })
  const menu = ctxMenu()
  assert((await settle(() => menu.count(), 1)) === 1, 'no menu after a right-click')
  assert(((await menu.getAttribute('aria-label')) || '').length > 0, 'the menu has no accessible name')
  const mb = await menu.boundingBox()
  assert(Math.abs(mb.x - x) < 4 && Math.abs(mb.y - y) < 4, `the menu is not at the pointer (menu ${Math.round(mb.x)},${Math.round(mb.y)}, pointer ${Math.round(x)},${Math.round(y)})`)
  const a = await settled((v) => v.role === 'menuitem')
  assert(a.role === 'menuitem', `expected the first action focused, got ${a.role}`)
  await page.keyboard.press('Escape')
  assert((await settle(() => menu.count(), 0)) === 0, 'Escape did not close the menu')
  assert(await row.evaluate((el) => el.contains(document.activeElement) && document.activeElement !== el), 'focus did not return to the row')
})

await test('ContextMenu: Shift+F10 on a focused row opens one menu below it; arrows skip the disabled action; Enter runs it and closes', async () => {
  const row = await centerRow()
  const btn = row.locator('button').first()
  await btn.focus()
  await page.keyboard.press('Shift+F10')
  const menu = ctxMenu()
  assert((await settle(() => menu.count(), 1)) === 1, 'Shift+F10 did not open exactly one menu')
  const rb = await row.boundingBox(), mb = await menu.boundingBox()
  assert(mb.y >= rb.y + rb.height - 2, 'the menu does not open below the row')
  const items = await menu.locator('[role="menuitem"]').evaluateAll((els) => els.map((e) => ({ text: e.textContent.trim(), disabled: e.getAttribute('aria-disabled') === 'true' })))
  const off = items.find((i) => i.disabled)
  assert(off, 'the demo has no disabled action to check')
  await settled((v) => v.role === 'menuitem')
  const seen = []
  for (let n = 0; n < items.length; n++) {
    const prev = (await active()).text
    await page.keyboard.press('ArrowDown')
    seen.push((await settled((v) => v.text !== prev)).text)
  }
  assert(!seen.includes(off.text), 'ArrowDown landed on the disabled action')
  await page.keyboard.press('Home')
  const first = (await settled((v) => v.text === items[0].text)).text
  assert(first === items[0].text, 'Home did not go to the first action')
  await page.keyboard.press('Enter')
  assert((await settle(() => menu.count(), 0)) === 0, 'Enter did not close the menu')
  const said = await page.locator('[data-context-result]').textContent()
  assert(said.includes(first), `the action did not run: "${said}"`)
  assert(await btn.evaluate((el) => el === document.activeElement), 'focus did not return to the row')
})

await test('ContextMenu: every action in the menu is also behind the visible More button of the row', async () => {
  const row = await centerRow()
  await row.locator('button').first().focus()
  await page.keyboard.press('Shift+F10')
  const menu = ctxMenu()
  await menu.waitFor()
  const inContext = await menu.locator('[role="menuitem"]').allTextContents()
  await page.keyboard.press('Escape')
  await settle(() => menu.count(), 0)
  const more = row.locator('[aria-haspopup="menu"]')
  assert((await more.count()) === 1, 'the row has no visible More button')
  assert(((await more.getAttribute('aria-label')) || '').length > 0, 'the More button has no name')
  await more.focus()
  await page.keyboard.press('Enter')
  const dd = row.locator('[role="menu"]')
  await dd.waitFor()
  const inMore = await dd.locator('[role="menuitem"]').allTextContents()
  await page.keyboard.press('Escape')
  assert(inContext.length > 0 && JSON.stringify(inMore) === JSON.stringify(inContext), `the More menu has other actions: [${inMore.join(', ')}] vs [${inContext.join(', ')}]`)
})

// Slider (DDR-DS-037): the native range input with a visible value, marks and limits.
const markedSlider = () => page.locator('[data-pance-slider]:has([data-slider-marks])').first()
const sliderValue = (input) => input.evaluate((el) => Number(el.value))

await test('Slider: a named native slider; Home, ArrowRight and End move it by step and the spoken value follows', async () => {
  await page.goto(`${BASE}/forms`, { waitUntil: 'networkidle' })
  const box = markedSlider()
  await box.scrollIntoViewIfNeeded()
  const input = box.locator('input[type="range"]')
  assert((await input.count()) === 1, 'no slider with marks on the Forms page')
  const named = await input.evaluate((el) => (el.labels?.length ?? 0) > 0 || !!el.getAttribute('aria-label') || !!el.getAttribute('aria-labelledby'))
  assert(named, 'the slider has no accessible name')
  const [min, max, step] = await input.evaluate((el) => [Number(el.min), Number(el.max), Number(el.step) || 1])
  await input.focus()
  await page.keyboard.press('Home')
  assert((await settle(() => sliderValue(input), min)) === min, 'Home did not go to the minimum')
  await page.keyboard.press('ArrowRight')
  assert((await settle(() => sliderValue(input), min + step)) === min + step, 'ArrowRight did not move one step')
  await page.keyboard.press('End')
  assert((await settle(() => sliderValue(input), max)) === max, 'End did not go to the maximum')
  const shown = ((await box.locator('output').textContent()) ?? '').trim()
  const spoken = await settle(() => input.getAttribute('aria-valuetext'), shown)
  assert(shown && spoken === shown, `the visible value "${shown}" and the spoken value "${spoken}" differ`)
})

await test('Slider: marks and limits are hidden from screen readers, and the hint of its Field describes it', async () => {
  const box = markedSlider()
  assert((await box.locator('[data-slider-marks]').getAttribute('aria-hidden')) === 'true', 'the marks are read out, but the value already says it')
  const input = box.locator('input[type="range"]')
  const ids = ((await input.getAttribute('aria-describedby')) ?? '').split(' ').filter(Boolean)
  assert(ids.length > 0, 'the slider is not described by the hint of its Field')
  const hint = await page.evaluate((list) => list.map((id) => document.getElementById(id)?.textContent ?? '').join(' ').trim(), ids)
  assert(hint.length > 0, 'aria-describedby points at nothing')
})

await test('Slider: a disabled slider cannot be focused or changed', async () => {
  const off = page.locator('[data-pance-slider] input[type="range"][disabled]').first()
  assert((await off.count()) === 1, 'the Forms page has no disabled slider to check')
  const before = await sliderValue(off)
  const focused = await off.evaluate((el) => { el.focus(); return document.activeElement === el })
  assert(!focused, 'a disabled slider took focus')
  assert((await sliderValue(off)) === before, 'a disabled slider changed')
})

// The rest of block 2 (DDR-DS-038): SearchField, CloseButton, the announcer, Label and Fieldset.
const firstSearch = () => page.locator('main [data-pance-search]').first()
const announced = () => page.evaluate(() => [...document.querySelectorAll('[data-pance-announcer] [aria-live]')].map((r) => r.textContent ?? '').join(' ').trim())

await test('SearchField: a search input whose × clears it without a Tab stop; Escape clears, keeps focus and is announced', async () => {
  await page.goto(`${BASE}/forms`, { waitUntil: 'networkidle' })
  const box = firstSearch()
  await box.scrollIntoViewIfNeeded()
  const input = box.locator('input[type="search"]')
  assert((await input.count()) === 1, 'no search input on the Forms page')
  const named = await input.evaluate((el) => (el.labels?.length ?? 0) > 0 || !!el.getAttribute('aria-label'))
  assert(named, 'the search input has no accessible name')
  await input.fill('checkout')
  const clear = box.locator('button[aria-label]')
  assert((await settle(() => clear.count(), 1)) === 1, 'no clear button once there is text')
  assert((await clear.getAttribute('tabindex')) === '-1', 'the clear button is in the Tab order')
  assert((await clear.getAttribute('type')) === 'button', 'the clear button would submit a form')
  await input.focus()
  await page.keyboard.press('Tab')
  assert(!(await clear.evaluate((el) => el === document.activeElement)), 'Tab stopped on the clear button')
  await input.focus()
  await page.keyboard.press('Escape')
  assert((await settle(() => input.inputValue(), '')) === '', 'Escape did not clear the search')
  assert(await input.evaluate((el) => el === document.activeElement), 'focus left the search after Escape')
  assert((await settle(() => clear.count(), 0)) === 0, 'the clear button stays when there is no text')
  const said = await settle(() => announced().then((a) => (/clear|borrad/i.test(a) ? 'yes' : a)), 'yes')
  assert(said === 'yes', `the clear was not announced: "${said}"`)
})

await test('SearchField: Enter runs onSubmit with the text; landmark puts it in a named search region', async () => {
  const input = firstSearch().locator('input[type="search"]')
  await input.fill('auth')
  await input.press('Enter')
  const result = page.locator('[data-search-result]').first()
  assert((await settle(() => result.textContent().then((t) => (t ?? '').includes('auth')), true)) === true, 'Enter did not run onSubmit with the text')
  const region = page.locator('main [role="search"]')
  assert((await region.count()) === 1, 'the site search example is not one search region')
  assert(((await region.getAttribute('aria-label')) ?? '').length > 0, 'the search region has no name')
  assert((await region.locator('[data-pance-search]').count()) === 1, 'the search region does not hold the search field')
  assert((await page.locator('main [data-pance-search]').count()) > 1, 'the page should also show a search field without a region')
})

await test('Fieldset: a group named by its legend; disabled reaches every field inside it', async () => {
  const sets = page.locator('main fieldset')
  assert((await sets.count()) >= 2, 'the Forms page needs a Fieldset and a disabled Fieldset')
  const first = sets.first()
  const legend = ((await first.locator('legend').textContent()) ?? '').trim()
  assert(legend.length > 0, 'the Fieldset has no legend')
  assert((await first.locator('input').count()) >= 2, 'the Fieldset should group several fields')
  const off = page.locator('main fieldset[disabled]').first()
  assert((await off.count()) === 1, 'no disabled Fieldset to check')
  const allOff = await off.evaluate((el) => [...el.querySelectorAll('input, button, select, textarea')].every((c) => c.matches(':disabled')))
  assert(allOff, 'a field inside a disabled Fieldset can still be used')
})

await test('Label: names a control laid out on its own', async () => {
  const lbl = page.locator('main [data-pance-label]').first()
  assert((await lbl.count()) === 1, 'no standalone Label on the Forms page')
  const id = await lbl.getAttribute('id')
  const forId = await lbl.getAttribute('for')
  const target = id ? page.locator(`[aria-labelledby~="${id}"]`) : page.locator(`#${forId}`)
  assert((await target.count()) >= 1, 'the Label does not name any control')
})

await test('CloseButton: every close and dismiss button on Feedback is a named type="button" of at least 24 px', async () => {
  await page.goto(`${BASE}/feedback`, { waitUntil: 'networkidle' })
  const buttons = await page.locator('main [data-pance-close]').evaluateAll((els) => els.map((b) => { const r = b.getBoundingClientRect(); return { type: b.getAttribute('type'), name: b.getAttribute('aria-label') ?? '', w: r.width, h: r.height } }))
  assert(buttons.length > 0, 'the Feedback page has no CloseButton')
  for (const b of buttons) {
    assert(b.type === 'button', 'a close button would submit a form')
    assert(b.name.length > 0, 'a close button has no name')
    assert(b.w >= 24 && b.h >= 24, `a close button is ${b.w}×${b.h}, under 24 px`)
  }
})

await test('DataTable: its search is a SearchField, and Escape clears the filter', async () => {
  await page.goto(`${BASE}/table`, { waitUntil: 'networkidle' })
  const input = page.locator('main section [data-pance-search] input[type="search"]').first()
  assert((await input.count()) === 1, 'the table search is not a SearchField')
  await input.scrollIntoViewIfNeeded()
  await input.fill('zzzz')
  await input.press('Escape')
  assert((await settle(() => input.inputValue(), '')) === '', 'Escape did not clear the table search')
})

// ── Block 3: funnel, radar, Sankey and stage bars (DDR-DS-039) ─────────────
await page.goto(`${BASE}/dataviz`, { waitUntil: 'networkidle' })
const chart = (kind) => page.locator(`main figure[data-pance-chart="${kind}"]`).first()
const readoutOf = (fig) => async () => (((await fig.locator('[role="status"]').first().textContent()) ?? '').trim())

await test('FunnelChart: arrows move through the stages and read the share of the start and of the stage before', async () => {
  const fig = chart('funnel')
  assert((await fig.count()) === 1, 'no FunnelChart on the Data viz page')
  const group = fig.locator('[role="group"][tabindex="0"]').first()
  await group.focus()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowDown')
  const text = readoutOf(fig)
  assert((await settle(async () => /of the start/.test(await text()) && /of the previous/.test(await text()), true)) === true, `the second stage does not read both shares: "${await text()}"`)
  await page.keyboard.press('Home')
  assert((await settle(async () => !/of the previous/.test(await text()) && (await text()).length > 0, true)) === true, 'the first stage should read no share of a stage before it')
  await fig.getByRole('button', { name: /table/i }).click()
  assert((await fig.locator('table thead th').count()) === 4, 'the funnel table should have the stage, its value and both shares')
})

await test('RadarChart: left and right move between axes, up and down between series', async () => {
  const fig = chart('radar')
  assert((await fig.count()) === 1, 'no RadarChart on the Data viz page')
  const group = fig.locator('[role="group"][tabindex="0"]').first()
  await group.focus()
  await page.keyboard.press('ArrowRight')
  const text = readoutOf(fig)
  assert((await settle(async () => (await text()).length > 0, true)) === true, 'no readout after ArrowRight')
  const first = await text()
  await page.keyboard.press('ArrowRight')
  assert((await settle(async () => (await text()) !== first, true)) === true, 'ArrowRight did not move to the next axis')
  const axis = await text()
  await page.keyboard.press('ArrowDown')
  assert((await settle(async () => (await text()) !== axis, true)) === true, 'ArrowDown did not move to the next series')
  assert((await fig.locator('ul li').count()) >= 2, 'a radar with two series needs a legend')
})

await test('SankeyChart: arrows move between nodes by column and read what comes in and goes out', async () => {
  const fig = chart('sankey')
  assert((await fig.count()) === 1, 'no SankeyChart on the Data viz page')
  const group = fig.locator('[role="group"][tabindex="0"]').first()
  await group.focus()
  await page.keyboard.press('ArrowDown')
  const text = readoutOf(fig)
  assert((await settle(async () => /\bOut\b/.test(await text()), true)) === true, `a source node should read what goes out: "${await text()}"`)
  const source = await text()
  await page.keyboard.press('ArrowDown')
  assert((await settle(async () => (await text()) !== source, true)) === true, 'ArrowDown did not move to the next node in the column')
  await page.keyboard.press('ArrowRight')
  assert((await settle(async () => /\bIn\b/.test(await text()) && /\bOut\b/.test(await text()), true)) === true, `a middle node should read what comes in and goes out: "${await text()}"`)
  await fig.getByRole('button', { name: /table/i }).click()
  assert((await fig.locator('table tbody tr').count()) >= 4, 'the Sankey table should list every flow')
})

await test('StageBarChart: arrows move between stages and rows and read each share as a percentage', async () => {
  const fig = chart('stage-bars')
  assert((await fig.count()) === 1, 'no StageBarChart on the Data viz page')
  const group = fig.locator('[role="group"][tabindex="0"]').first()
  await group.focus()
  await page.keyboard.press('ArrowRight')
  const text = readoutOf(fig)
  assert((await settle(async () => /%/.test(await text()), true)) === true, `no percentage read: "${await text()}"`)
  const cell = await text()
  await page.keyboard.press('ArrowDown')
  assert((await settle(async () => (await text()) !== cell, true)) === true, 'ArrowDown did not move to the next row')
  assert((await fig.locator('ul li').count()) >= 2, 'the stages need a legend')
})

await browser.close()
for (const r of results) console.log(r.join('  '))
const failed = results.filter((r) => r[0] === '✗').length
console.log(`\n${results.length - failed}/${results.length} passed`)
process.exit(failed ? 1 : 0)
