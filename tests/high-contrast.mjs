// High-contrast mode (DDR-DS-032): the generated stylesheet carries the high-contrast values for light and dark,
// opted into with data-contrast="more" or, when the page sets no data-contrast, by the system's prefers-contrast: more.
// Pure Node: reads the stylesheet that `pnpm tokens` writes; the ratios themselves are checked by tests/contrast.mjs.
import fs from 'node:fs'
import { createContrast } from '../src/site/contrast-pairs.ts'

const css = fs.readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8')
const failures = []
const check = (ok, msg) => { if (!ok) failures.push(msg) }

// Body of the first rule whose selector is exactly `selector` (optionally inside an @media block).
const ruleBody = (selector, media) => {
  let scope = css
  if (media) {
    const at = css.indexOf(`@media ${media} {`)
    if (at < 0) return null
    scope = css.slice(at)
  }
  const start = scope.indexOf(`${selector} {`)
  if (start < 0) return null
  return scope.slice(start, scope.indexOf('}', start))
}
const has = (body, name, value) => body !== null && body.includes(`${name}: ${value};`)

const LIGHT = ":root[data-contrast='more']:not([data-theme='dark'])"
const DARK = ":root[data-contrast='more'][data-theme='dark']"
const SYS_LIGHT = ":root:not([data-contrast]):not([data-theme='dark'])"
const SYS_DARK = ":root:not([data-contrast])[data-theme='dark']"
const MEDIA = '(prefers-contrast: more)'

for (const [sel, media, mode] of [[LIGHT, null, 'light'], [DARK, null, 'dark'], [SYS_LIGHT, MEDIA, 'light'], [SYS_DARK, MEDIA, 'dark']]) {
  const body = ruleBody(sel, media)
  check(body !== null, `tokens.css has no rule for ${sel}${media ? ` inside @media ${media}` : ''}`)
  if (body === null) continue
  const fg = mode === 'light' ? 'var(--pance-color-slate-950)' : 'var(--pance-color-white)'
  // Through the brand ramp (DDR-DS-041), so the step holds for every brand theme
  const solid = mode === 'light' ? 'var(--pance-color-brand-800)' : 'var(--pance-color-brand-300)'
  check(has(body, '--pance-color-fg-default', fg), `${sel}: fg.default should be ${fg}`)
  check(has(body, '--pance-color-intent-primary-solid', solid), `${sel}: intent.primary.solid should be ${solid}`)
}

// Option B (chosen on 21 Dec 2026): in high contrast, surfaces and buttons get a 2 px edge in border.strong, drawn
// as an inset outline so the component keeps its size. The edge reads at 10:1 or more on the page and on surfaces.
const components = fs.readFileSync(new URL('../src/styles/components.css', import.meta.url), 'utf8')
const flat = components.replace(/\s+/g, ' ')
const EDGE = '{ outline: 2px solid var(--pance-color-border-strong); outline-offset: -2px; }'
check(flat.includes(`:root[data-contrast='more'] [data-pance-edge] ${EDGE}`), "components.css: [data-pance-edge] needs a 2 px inset outline under data-contrast='more'")
const sys = flat.indexOf('@media (prefers-contrast: more) {')
check(sys >= 0 && flat.slice(sys).includes(`:root:not([data-contrast]) [data-pance-edge] ${EDGE}`), 'components.css: [data-pance-edge] needs the same outline under prefers-contrast: more when the page sets no data-contrast')
const src = (f) => fs.readFileSync(new URL(`../src/components/${f}`, import.meta.url), 'utf8')
const fnBody = (file, name) => { const s = src(file); const i = s.indexOf(`export function ${name}(`); return i < 0 ? '' : s.slice(i, s.indexOf('\nexport ', i + 1) > 0 ? s.indexOf('\nexport ', i + 1) : undefined) }
for (const [file, name] of [['layout.tsx', 'Card'], ['layout.tsx', 'Panel'], ['overlays.tsx', 'Modal'], ['overlays.tsx', 'Drawer'], ['overlays.tsx', 'Popover'], ['forms.tsx', 'Fieldset'], ['button.tsx', 'Button']]) {
  check(/data-pance-edge/.test(fnBody(file, name)), `${name} must carry data-pance-edge so it gets the high-contrast edge`)
}
// DropdownMenu and ContextMenu draw the same menu (DDR-DS-036): the shared MenuList carries the edge for both.
const ov = src('overlays.tsx')
const menuList = ov.indexOf('function MenuList(')
check(menuList >= 0 && /data-pance-edge/.test(ov.slice(menuList, ov.indexOf('\nexport ', menuList) > 0 ? ov.indexOf('\nexport ', menuList) : undefined)), 'the shared MenuList must carry data-pance-edge so both menus get the high-contrast edge')
for (const name of ['DropdownMenu', 'ContextMenu']) check(/<MenuList\b/.test(fnBody('overlays.tsx', name)), `${name} must draw its menu with the shared MenuList`)
check(/data-pance-edge=\{variant === 'filled' \|\| variant === 'outlined'/.test(fnBody('button.tsx', 'Button')), 'Button gets the edge only when filled or outlined (text and link buttons have no surface)')
const files = Object.fromEntries(['primitives', 'semantic', 'components'].map((f) => [f, JSON.parse(fs.readFileSync(new URL(`../tokens/${f}.json`, import.meta.url), 'utf8'))]))
const c = createContrast(files)
for (const mode of ['high-contrast', 'high-contrast-dark']) for (const bg of ['color.bg.page', 'color.bg.surface']) {
  const r = c.ratio('color.border.strong', bg, mode)
  check(r >= 10, `${mode}: border.strong on ${bg} is ${r.toFixed(2)}:1, the edge needs 10:1`)
}

if (failures.length) {
  console.error(failures.map((f) => `  ✗ ${f}`).join('\n'))
  process.exit(1)
}
console.log('high-contrast: light and dark rules, by attribute and by system preference, and the 2 px edge on surfaces and buttons')
