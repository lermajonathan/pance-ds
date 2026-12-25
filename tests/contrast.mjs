// WCAG 2.2 contrast check for every token pair Pance promises, in every colour mode and for every brand theme (DDR-DS-041).
// Pure Node (no browser): reads tokens/*.json, resolves aliases per mode and computes ratios.
//   node tests/contrast.mjs            → light is blocking (exit 1 on failure), dark is reported
//   node tests/contrast.mjs --strict   → dark is blocking too
import fs from 'node:fs'
import { CONTRAST_MODES, TEXT, UI, isHigh, minimumFor, createContrast, brandsIn } from '../src/site/contrast-pairs.ts'

const STRICT = process.argv.includes('--strict')
const read = (f) => JSON.parse(fs.readFileSync(new URL(`../tokens/${f}.json`, import.meta.url), 'utf8'))

/* ── Pairs and maths live in one module, shared with the docs page that lists them ── */
const FILES = { primitives: read('primitives'), semantic: read('semantic'), components: read('components') }
const BRANDS = ['aqua', ...brandsIn(FILES)]
// Re-bound for each brand in the run loop below; the checks read whichever brand is current.
let { tokens, modeValue, resolve, parse, over, lum, ratio, pairs } = createContrast(FILES)
const MODES = Object.fromEntries(CONTRAST_MODES.map((m) => [m, true]))

/* ── Gradients that carry text: every stop, composited over the base layer, must keep 4.5:1 with the text colours ── */
const GRADIENT_TEXT = { hero: ['color.fg.default', 'color.fg.soft'], 'surface-soft': ['color.fg.default', 'color.fg.soft'] }
const stopColour = (c, mode) => {
  if (c === 'transparent') return null
  const m = String(c).match(/^\{([^}]+)\}$/)
  return parse(m ? resolve(m[1], mode) : c)
}
const gradientChecks = (mode) => {
  const out = []
  for (const [name, texts] of Object.entries(GRADIENT_TEXT)) {
    const t = tokens.get(`gradient.${name}`)
    const layers = modeValue(t, mode)
    const bases = layers.at(-1).stops.map((st) => stopColour(st.color, mode)).filter(Boolean)
    for (const layer of layers) for (const st of layer.stops) {
      const c = stopColour(st.color, mode)
      if (!c) continue
      for (const base of bases) {
        const bg = over([c[0], c[1], c[2], (st.opacity ?? 1) * c[3]], base)
        for (const text of texts) {
          const fg = over(parse(resolve(text, mode)), bg)
          const [hi, lo] = [lum(fg), lum(bg)].sort((x, y) => y - x)
          out.push({ r: (hi + 0.05) / (lo + 0.05), what: `${text} on gradient.${name} (${st.position} stop)` })
        }
      }
    }
  }
  return out
}

/* ── Perceptual colour (OKLab): lightness for the data palettes, distance for "does it read as X" ── */
const oklab = ([r, g, b]) => {
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
  const [R, G, B] = [r, g, b].map(lin)
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B)
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B)
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]
}
const oklabLightness = (rgb) => oklab(rgb)[0]
const distance = (a, b) => 100 * Math.hypot(...oklab(a).map((v, i) => v - oklab(b)[i]))

/* ── Categorical data colours in dark mode must sit in one lightness band (DDR-DS-027) ──
   Perceptual lightness (OKLCH L) is what keeps eight series reading as equals on the dark chart surface. */
const DARK_BAND = { min: 0.48, max: 0.67 }
const SERIES_SLOTS = [1, 2, 3, 4, 5, 6, 7, 8]
const lightnessBandChecks = (mode) => {
  if (mode !== 'dark') return []
  return SERIES_SLOTS.map((n) => {
    const path = `color.dataviz.series.${n}`
    const L = oklabLightness(parse(resolve(path, mode)))
    return { L, ok: L >= DARK_BAND.min && L <= DARK_BAND.max, what: `${path} lightness in the dark band (OKLCH L ${DARK_BAND.min}–${DARK_BAND.max})`, colour: resolve(path, mode) }
  })
}

/* ── Diverging data ramp (DDR-DS-027): aqua ↔ neutral ↔ orange ──
   Steps 1–5 run from the aqua pole to the centre, step 6 is the neutral centre, steps 7–11 run from the centre
   to the warm pole. Lightness must fall monotonically away from the centre, both arms must match each other
   (so the ramp is not louder on one side), and the warm pole must not read as the danger colour. */
const DIVERGING = { steps: Array.from({ length: 11 }, (_, i) => `color.viz.diverging.${i + 1}`), centre: 5, mirrorTolerance: 0.06, minDistanceFromDanger: 8 }
const divergingChecks = (mode) => {
  if (mode !== 'light') return []
  const colours = DIVERGING.steps.map((p) => parse(resolve(p, mode)))
  const L = colours.map((c) => oklab(c)[0])
  const c = DIVERGING.centre
  const out = []
  for (let i = 0; i < c; i++) out.push({ ok: L[i] < L[i + 1], what: `diverging.${i + 1} is darker than diverging.${i + 2} (cool arm gets lighter toward the centre)` })
  for (let i = c; i < L.length - 1; i++) out.push({ ok: L[i] > L[i + 1], what: `diverging.${i + 1} is lighter than diverging.${i + 2} (warm arm gets darker away from the centre)` })
  for (let k = 1; k <= c; k++) {
    const gap = Math.abs(L[c - k] - L[c + k])
    out.push({ ok: gap <= DIVERGING.mirrorTolerance, what: `diverging.${c - k + 1} and diverging.${c + k + 1} match in lightness (Δ ${gap.toFixed(3)} ≤ ${DIVERGING.mirrorTolerance})` })
  }
  const pole = colours.at(-1), danger = parse(resolve('color.intent.danger.solid', mode))
  const d = distance(pole, danger)
  out.push({ ok: d >= DIVERGING.minDistanceFromDanger, what: `warm pole is ≥ ${DIVERGING.minDistanceFromDanger} ΔE from the danger colour (is ${d.toFixed(1)})` })
  return out
}

/* ── One status-colour system (DDR-DS-028) ──
   The old data-viz status tokens (color.viz.status.*) are deprecated aliases of the intent colours, so a chart and a
   button never disagree about what "good", "warning" or "critical" look like. "serious" has no intent and keeps its value. */
const STATUS_ALIASES = [
  ['color.viz.status.good.solid', 'color.intent.success.fg'], ['color.viz.status.good.soft', 'color.intent.success.soft'],
  ['color.viz.status.warning.solid', 'color.intent.warning.fg'], ['color.viz.status.warning.soft', 'color.intent.warning.soft'],
  ['color.viz.status.critical.solid', 'color.intent.danger.fg'], ['color.viz.status.critical.soft', 'color.intent.danger.soft'],
]
const statusChecks = (mode) => {
  const out = []
  for (const [old, intent] of STATUS_ALIASES) {
    const alias = typeof tokens.get(old)?.value === 'string' && /^\{[^}]+\}$/.test(tokens.get(old).value)
    out.push({ ok: alias && resolve(old, mode) === resolve(intent, mode), what: `${old} is an alias of ${intent}` })
  }
  for (const [path, t] of tokens) if (path.startsWith('color.viz.status.')) out.push({ ok: Boolean(t.deprecated), what: `${path} is marked $deprecated` })
  return out
}

/* ── Focus rings as drawn (WCAG 1.4.11, 2.4.7) ──
   A box-shadow list paints its first layer on top. The thin line is what carries the contrast, so it must come
   first and sit on top of the wider halo; otherwise the halo covers it and only a pale glow is left. Each line must
   reach 3:1 on the page and on surfaces (4.5:1 in high contrast). */
const FOCUS_RINGS = ['focus.ring', 'focus.ring-danger', 'focus.ring-success']
const spreadPx = (l) => parseFloat(l.spread)
const focusRingChecks = (mode) => {
  const out = []
  for (const name of FOCUS_RINGS) {
    const layers = modeValue(tokens.get(name), mode)
    const top = layers[0]
    out.push({ ok: layers.every((l) => spreadPx(l) >= spreadPx(top)), what: `${name}: the thin line is the first layer, painted on top of the halo` })
    const m = String(top.color).match(/^\{([^}]+)\}$/)
    const line = parse(m ? resolve(m[1], mode) : top.color)
    for (const bgPath of ['color.bg.page', 'color.bg.surface']) {
      const bg = parse(resolve(bgPath, mode))
      const fg = over(line, bg)
      const [hi, lo] = [lum(fg), lum(bg)].sort((x, y) => y - x)
      const r = (hi + 0.05) / (lo + 0.05)
      const min = minimumFor(UI, mode)
      out.push({ ok: r + 1e-9 >= min, what: `${name} line on ${bgPath} is ${r.toFixed(2)}:1 (needs ${min}:1)` })
    }
  }
  return out
}

/* ── Run: every brand × every mode ── */
let blocking = 0
const report = {}
if (!BRANDS.includes('indigo')) { console.log('✗ expected the indigo brand theme in tokens/semantic.json (color.brand.* → pance.brands)'); blocking++ }
for (const brand of BRANDS) {
;({ tokens, modeValue, resolve, parse, over, lum, ratio, pairs } = createContrast(FILES, brand === 'aqua' ? undefined : brand))
for (const mode of Object.keys(MODES)) {
  const fails = []
  for (const { fg, bg, min: base, what } of pairs) {
    const min = minimumFor(base, mode)
    const r = ratio(fg, bg, mode)
    if (r + 1e-9 < min) fails.push({ what, r, min, fg: resolve(fg, mode), bg: resolve(bg, mode) })
  }
  const gc = gradientChecks(mode)
  for (const g of gc) if (g.r + 1e-9 < TEXT) fails.push({ what: g.what, r: g.r, min: TEXT, fg: 'text', bg: 'gradient' })
  const bands = lightnessBandChecks(mode)
  for (const b of bands) if (!b.ok) fails.push({ what: b.what, r: b.L, min: DARK_BAND.min, fg: b.colour, bg: `L ${b.L.toFixed(3)}`, band: true })
  const diverging = divergingChecks(mode)
  for (const d of diverging) if (!d.ok) fails.push({ what: d.what, r: 0, min: 0, fg: '', bg: 'diverging', band: true })
  const status = statusChecks(mode)
  for (const c of status) if (!c.ok) fails.push({ what: c.what, r: 0, min: 0, fg: '', bg: 'status', band: true })
  const rings = focusRingChecks(mode)
  for (const c of rings) if (!c.ok) fails.push({ what: c.what, r: 0, min: 0, fg: '', bg: 'focus ring', band: true })
  const total = pairs.length + gc.length + bands.length + diverging.length + status.length + rings.length
  report[`${brand}/${mode}`] = fails
  const blocks = mode === 'light' || isHigh(mode) || STRICT
  if (blocks) blocking += fails.length
  console.log(`\n${brand.toUpperCase()} · ${mode.toUpperCase()} · ${total - fails.length}/${total} pairs pass${fails.length && !blocks ? ' (draft mode, not blocking)' : ''}`)
  for (const f of fails) {
    const mark = blocks ? '✗' : '•'
    console.log(f.band ? `  ${mark} ${f.bg}  ${f.what}  (${f.fg})` : `  ${mark} ${f.r.toFixed(2)}:1 < ${f.min}:1  ${f.what}  (${f.fg} on ${f.bg})`)
  }
}
}
process.exit(blocking ? 1 : 0)
