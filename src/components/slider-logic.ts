/* Pance · Slider logic — framework-free, so tests/slider.mjs runs it without a browser.
   How a value snaps to the steps, where it sits on the track and which marks show. */

/* Decimal places of a step, so 0.1 + 0.2 lands on 0.3 and not 0.30000000000000004. */
const decimals = (n: number) => { const s = String(n); const i = s.indexOf('.'); return i < 0 ? 0 : s.length - i - 1 }

/** Puts a value inside [min, max] on a step counted from min, like the native range input. Half way goes up;
 *  a max that is not on a step gives the last step below it. Not a number gives min. */
export function snapValue(value: number, min: number, max: number, step = 1): number {
  if (!Number.isFinite(value)) return min
  const s = step > 0 ? step : 1
  const places = Math.max(decimals(s), decimals(min))
  const last = Math.floor((max - min) / s + 1e-9)
  const n = Math.min(last, Math.max(0, Math.round((value - min) / s)))
  return Number((min + n * s).toFixed(places))
}

/** Where a value sits on the track, from 0 to 100. An empty range is 0. */
export function percentOf(value: number, min: number, max: number): number {
  if (max <= min) return 0
  return Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100))
}

export type SliderMark = number | { value: number; label?: string }
export type NormalizedMark = { value: number; label: string; pct: number }

/** Marks inside the range, in order, each with a label (its own, or the formatted value) and its place on the track. */
export function normalizeMarks(marks: SliderMark[] | undefined, min: number, max: number, format: (v: number) => string = String): NormalizedMark[] {
  if (!marks) return []
  return marks
    .map((m) => (typeof m === 'number' ? { value: m } : m))
    .filter((m) => m.value >= min && m.value <= max)
    .sort((a, b) => a.value - b.value)
    .map((m) => ({ value: m.value, label: m.label ?? format(m.value), pct: percentOf(m.value, min, max) }))
}
