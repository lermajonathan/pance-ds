// High-contrast mode (DDR-DS-032): the generated stylesheet carries the high-contrast values for light and dark,
// opted into with data-contrast="more" or, when the page sets no data-contrast, by the system's prefers-contrast: more.
// Pure Node: reads the stylesheet that `pnpm tokens` writes; the ratios themselves are checked by tests/contrast.mjs.
import fs from 'node:fs'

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
  const solid = mode === 'light' ? 'var(--pance-color-aqua-800)' : 'var(--pance-color-aqua-300)'
  check(has(body, '--pance-color-fg-default', fg), `${sel}: fg.default should be ${fg}`)
  check(has(body, '--pance-color-intent-primary-solid', solid), `${sel}: intent.primary.solid should be ${solid}`)
}

if (failures.length) {
  console.error(failures.map((f) => `  ✗ ${f}`).join('\n'))
  process.exit(1)
}
console.log('high-contrast: light and dark rules, by attribute and by system preference')
