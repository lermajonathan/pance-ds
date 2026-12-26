/* Pance · the contrast promises (WCAG 2.2) and the maths behind them.
   One list of token pairs, read by tests/contrast.mjs (which blocks on them) and by the docs page that
   shows them, so the page cannot drift from the test. Plain TypeScript with no imports, so Node runs it
   as is and Vite bundles it for the site. */

export type ContrastMode = 'light' | 'dark' | 'high-contrast' | 'high-contrast-dark'
export type ContrastGroup = 'intents' | 'text' | 'controls' | 'dataviz' | 'components' | 'buttons' | 'badges'
export type ContrastPair = { fg: string; bg: string; min: number; what: string; group: ContrastGroup }
export type ContrastRow = ContrastPair & { modes: Record<ContrastMode, { ratio: number; min: number; pass: boolean }> }
export type TokenFiles = { primitives: unknown; semantic: unknown; components: unknown }
type Token = { value: unknown; modes?: Record<string, unknown>; brands?: Record<string, unknown>; deprecated?: unknown }
type Rgba = number[]

export const CONTRAST_MODES: ContrastMode[] = ['light', 'dark', 'high-contrast', 'high-contrast-dark']
/** A high-contrast mode falls back to its base mode when a token has no value of its own (DDR-DS-032). */
const FALLBACK: Record<ContrastMode, string[]> = { light: [], dark: ['dark'], 'high-contrast': ['high-contrast'], 'high-contrast-dark': ['high-contrast-dark', 'dark'] }
export const TEXT = 4.5
export const UI = 3
/** High contrast raises every promise: text to 7:1 (WCAG 1.4.6) and controls, focus and data marks to 4.5:1. */
export const HIGH: Record<number, number> = { [TEXT]: 7, [UI]: 4.5 }
export const isHigh = (mode: ContrastMode) => mode.startsWith('high-contrast')
export const minimumFor = (base: number, mode: ContrastMode) => (isHigh(mode) ? HIGH[base] : base)
export const INTENTS = ['primary', 'secondary', 'success', 'info', 'warning', 'help', 'danger', 'contrast']

/** Brand themes named in the tokens (pance.brands on color.brand.*), besides the default aqua (DDR-DS-041). */
export function brandsIn(files: TokenFiles): string[] {
  const out = new Set<string>()
  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object') return
    const n = node as Record<string, unknown>
    const ext = n.$extensions as Record<string, Record<string, unknown>> | undefined
    for (const b of Object.keys(ext?.['pance.brands'] ?? {})) out.add(b)
    for (const [k, v] of Object.entries(n)) if (!k.startsWith('$')) walk(v)
  }
  walk(files.semantic)
  return [...out]
}

/** `brand` resolves the brand ramp to that brand's values; leave it out for the default (aqua). */
export function createContrast(files: TokenFiles, brand?: string) {
  const tokens = new Map<string, Token>()
  const walk = (node: unknown, path: string[]) => {
    if (!node || typeof node !== 'object') return
    const n = node as Record<string, unknown>
    if ('$value' in n) {
      const ext = n.$extensions as Record<string, Record<string, unknown>> | undefined
      tokens.set(path.join('.'), { value: n.$value, modes: ext?.['pance.modes'], brands: ext?.['pance.brands'], deprecated: n.$deprecated })
      return
    }
    for (const [k, v] of Object.entries(n)) if (!k.startsWith('$') && v && typeof v === 'object') walk(v, [...path, k])
  }
  for (const tier of [files.primitives, files.semantic, files.components]) walk(tier, [])

  const modeValue = (t: Token, mode: ContrastMode): unknown => {
    for (const m of FALLBACK[mode]) if (t.modes?.[m] !== undefined) return t.modes[m]
    return t.value
  }
  const resolve = (path: string, mode: ContrastMode, depth = 0): unknown => {
    const t = tokens.get(path)
    if (!t) throw new Error(`Unknown token ${path}`)
    if (depth > 20) throw new Error(`Alias loop at ${path}`)
    const raw = brand && t.brands?.[brand] !== undefined ? t.brands[brand] : modeValue(t, mode)
    const m = typeof raw === 'string' && raw.match(/^\{([^}]+)\}$/)
    return m ? resolve(m[1], mode, depth + 1) : raw
  }

  /* Colour maths: sRGB relative luminance, alpha composited over the background. */
  const parse = (input: unknown): Rgba => {
    const c = String(input).trim()
    if (c.startsWith('#')) {
      const h = c.length === 4 ? [...c.slice(1)].map((x) => x + x).join('') : c.slice(1)
      return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).concat(h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1)
    }
    const m = c.match(/rgba?\(([^)]+)\)/)
    if (m) { const p = m[1].split(',').map(Number); return [p[0], p[1], p[2], p[3] ?? 1] }
    throw new Error(`Cannot parse colour ${c}`)
  }
  const over = (fg: Rgba, bg: Rgba): Rgba => fg.slice(0, 3).map((v, i) => v * fg[3] + bg[i] * (1 - fg[3])).concat(1)
  const lum = ([r, g, b]: Rgba) => {
    const ch = (v: number) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b)
  }
  const ratioOf = (fg: Rgba, bg: Rgba) => {
    const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x)
    return (a + 0.05) / (b + 0.05)
  }
  const ratio = (fgPath: string, bgPath: string, mode: ContrastMode, base = 'color.bg.surface') => {
    const page = parse(resolve(base, mode))
    const bg = over(parse(resolve(bgPath, mode)), page)
    const fg = over(parse(resolve(fgPath, mode)), bg)
    return ratioOf(fg, bg)
  }

  /* The promises: foreground, background, minimum, what it is, and where it belongs on the page. */
  const pairs: ContrastPair[] = []
  const add = (group: ContrastGroup, list: [string, string, number, string][]) => { for (const [fg, bg, min, what] of list) pairs.push({ fg, bg, min, what, group }) }
  const I = (i: string, k: string) => `color.intent.${i}.${k}`
  for (const i of INTENTS) {
    add('intents', [
      [I(i, 'fg'), 'color.bg.surface', TEXT, `${i} text on surface (outlined badge, text button)`],
      [I(i, 'fg'), I(i, 'soft'), TEXT, `${i} text on its soft fill (soft badge/alert)`],
      [I(i, 'fg'), I(i, 'soft-hover'), TEXT, `${i} text on soft hover`],
      [I(i, 'on-solid'), I(i, 'solid'), TEXT, `text on ${i} solid fill`],
      [I(i, 'on-solid'), I(i, 'solid-hover'), TEXT, `text on ${i} solid hover`],
      [I(i, 'on-solid'), I(i, 'solid-active'), TEXT, `text on ${i} solid active`],
    ])
  }
  for (const bg of ['page', 'surface', 'sunken']) {
    add('text', ['default', 'soft', 'muted'].map((fg) => [`color.fg.${fg}`, `color.bg.${bg}`, TEXT, `fg.${fg} on bg.${bg}`]))
    add('text', [['color.fg.link', `color.bg.${bg}`, TEXT, `link on bg.${bg}`], ['color.fg.brand', `color.bg.${bg}`, TEXT, `brand text on bg.${bg}`]])
  }
  add('text', [
    ['color.fg.subtle', 'color.bg.surface', TEXT, 'fg.subtle on surface (placeholders, chart axes)'],
    ['color.fg.inverse', 'color.bg.inverse', TEXT, 'inverse text on inverse bg'],
    ['tooltip.text', 'tooltip.bg', TEXT, 'tooltip'],
  ])
  // Non-text contrast (WCAG 1.4.11): focus indicator and the boundaries that identify controls
  add('controls', [
    ['color.border.focus', 'color.bg.surface', UI, 'focus ring on surface'],
    ['color.border.focus', 'color.bg.page', UI, 'focus ring on page'],
    ['checkbox.color.border', 'color.bg.surface', UI, 'unchecked checkbox boundary'],
    ['radio.color.border', 'color.bg.surface', UI, 'unselected radio boundary'],
    ['toggle.color.track-off', 'color.bg.surface', UI, 'switch track (off)'],
    ['toggle.color.track-on', 'color.bg.surface', UI, 'switch track (on)'],
    ['toggle.color.thumb', 'toggle.color.track-on', UI, 'switch thumb on track (on)'],
    ['checkbox.color.checked', 'color.bg.surface', UI, 'checked checkbox fill'],
    ['range-slider.color.primary', 'range-slider.color.track', UI, 'slider fill vs track'],
  ])
  // Data visualisation: text on the chart surface and every categorical slot (WCAG 1.4.3 / 1.4.11)
  add('dataviz', [
    ['color.dataviz.ink', 'color.dataviz.surface', TEXT, 'chart title and values'],
    ['color.dataviz.ink-muted', 'color.dataviz.surface', TEXT, 'chart subtitle and legend'],
    ['color.dataviz.axis-label', 'color.dataviz.surface', TEXT, 'chart axis labels'],
    ['color.dataviz.positive', 'color.dataviz.surface', UI, 'positive series'],
    ['color.dataviz.negative', 'color.dataviz.surface', UI, 'negative series'],
    ...[1, 2, 3, 4, 5, 6, 7, 8].map((n): [string, string, number, string] => [`color.dataviz.series.${n}`, 'color.dataviz.surface', UI, `chart series ${n}`]),
    ['color.dataviz.diverging-negative', 'color.dataviz.surface', UI, 'diverging bar, below the baseline (orange pole)'],
    ...['good', 'warning', 'critical'].map((k): [string, string, number, string] => [`color.dataviz.status.${k}`, 'color.dataviz.surface', UI, `chart status colour: ${k}`]),
  ])
  add('components', [
    ['spinner.arc', 'color.bg.surface', UI, 'spinner arc vs surface'],
    ['spinner.arc', 'color.bg.page', UI, 'spinner arc vs page'],
    ['empty-state.title-text', 'color.bg.surface', TEXT, 'empty state title'],
    ['empty-state.description-text', 'color.bg.surface', TEXT, 'empty state description'],
    ['empty-state.icon-color', 'empty-state.icon-bg', UI, 'empty state icon on its chip'],
    ...['default', 'warning', 'danger'].map((k): [string, string, number, string] => [`meter.color.${k}`, 'meter.color.track', UI, `meter ${k} fill vs track`]),
    ...['default', 'warning', 'danger'].map((k): [string, string, number, string] => [`meter.color.${k}`, 'color.bg.surface', UI, `meter ${k} fill vs surface`]),
    ['calendar.day-text', 'calendar.bg', TEXT, 'calendar day number'],
    ['calendar.day-text', 'calendar.day-bg-hover', TEXT, 'calendar day number on hover'],
    ['calendar.weekday-text', 'calendar.bg', TEXT, 'calendar weekday header'],
    ['calendar.selected-text', 'calendar.selected-bg', TEXT, 'selected day number'],
    ['calendar.range-text', 'calendar.range-bg', TEXT, 'day number inside a range'],
    ['calendar.selected-bg', 'calendar.bg', UI, 'selected day marker vs calendar'],
    ['calendar.today-border', 'calendar.bg', UI, "today's ring vs calendar"],
  ])
  for (const v of ['filled', 'outlined', 'text', 'link']) {
    for (const i of INTENTS) {
      const B = (k: string) => `button.color.${i}.${v}.${k}`
      if (v === 'filled') add('buttons', [[B('text'), B('bg'), TEXT, `button ${i} filled`], [B('text'), B('bg-hover'), TEXT, `button ${i} filled hover`]])
      if (v === 'outlined') {
        add('buttons', [[B('text'), 'color.bg.surface', TEXT, `button ${i} outlined`]])
        add('buttons', [[tokens.has(B('text-hover')) ? B('text-hover') : B('text'), B('bg-hover'), TEXT, `button ${i} outlined hover`]])
      }
      if (v === 'text') add('buttons', [[B('text'), B('bg-hover'), TEXT, `button ${i} text hover`]])
      if (v === 'link') add('buttons', [[B('text'), 'color.bg.surface', TEXT, `button ${i} link`]])
    }
  }
  for (const i of INTENTS) {
    const B = (k: string) => `badge.color.${i}.${k.replace('-', '.')}`
    add('badges', [[B('soft-text'), B('soft-bg'), TEXT, `badge ${i} soft`], [B('solid-text'), B('solid-bg'), TEXT, `badge ${i} solid`], [B('outlined-text'), B('outlined-bg'), TEXT, `badge ${i} outlined`]])
  }

  return { tokens, modeValue, resolve, parse, over, lum, ratioOf, ratio, pairs }
}

/** Every pair with its ratio and minimum in each mode, for the docs page, in the brand it is showing. */
export function contrastRows(files: TokenFiles, brand?: string): ContrastRow[] {
  const c = createContrast(files, brand)
  return c.pairs.map((p) => {
    const modes = {} as ContrastRow['modes']
    for (const mode of CONTRAST_MODES) {
      const ratio = c.ratio(p.fg, p.bg, mode)
      const min = minimumFor(p.min, mode)
      modes[mode] = { ratio, min, pass: ratio + 1e-9 >= min }
    }
    return { ...p, modes }
  })
}
