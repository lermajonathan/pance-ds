// Slider logic (framework-free, so it runs without a browser).
// How a value snaps to the steps, where it sits on the track and which marks show are pure functions in
// src/components/slider-logic.ts. The keyboard and ARIA behaviour of the component itself is in tests/keyboard.mjs.
const failures = []
const check = (ok, msg) => { if (!ok) failures.push(msg) }
const eq = (got, want, msg) => check(JSON.stringify(got) === JSON.stringify(want), `${msg}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`)

let m = null
try { m = await import('../src/components/slider-logic.ts') } catch (e) { check(false, `src/components/slider-logic.ts cannot be imported: ${e.message.split('\n')[0]}`) }

if (m) {
  const { snapValue, percentOf, normalizeMarks } = m

  // snapValue: inside the range and on a step counted from min, like the native control
  eq(snapValue(5.3, 0, 10, 1), 5, 'a value between steps goes to the nearest step')
  eq(snapValue(5.5, 0, 10, 1), 6, 'half way goes up')
  eq(snapValue(12, 0, 10, 1), 10, 'above max is max')
  eq(snapValue(-1, 0, 10, 1), 0, 'below min is min')
  eq(snapValue(0.3, 0, 1, 0.1), 0.3, 'decimal steps do not drift')
  eq(snapValue(4, 1, 5, 2), 5, 'steps count from min: 1, 3, 5')
  eq(snapValue(10, 0, 10, 3), 9, 'a max that is not on a step gives the last step below it')
  eq(snapValue(Number.NaN, 0, 10, 1), 0, 'not a number is min')

  // percentOf: where the value sits on the track
  eq(percentOf(40, 0, 100), 40, '40 of 0 to 100')
  eq(percentOf(3, 1, 5), 50, '3 of 1 to 5 is half way')
  eq(percentOf(5, 5, 5), 0, 'an empty range is 0')
  eq(percentOf(-5, 0, 100), 0, 'below min is 0')
  eq(percentOf(200, 0, 100), 100, 'above max is 100')

  // normalizeMarks: numbers or { value, label }, inside the range, in order, with a label and a position
  eq(normalizeMarks([3, 1, 2], 1, 3), [{ value: 1, label: '1', pct: 0 }, { value: 2, label: '2', pct: 50 }, { value: 3, label: '3', pct: 100 }], 'numbers become sorted marks')
  eq(normalizeMarks([{ value: 0, label: 'Off' }, { value: 100, label: 'Max' }], 0, 100), [{ value: 0, label: 'Off', pct: 0 }, { value: 100, label: 'Max', pct: 100 }], 'labels are kept')
  eq(normalizeMarks([0, 50, 150], 0, 100), [{ value: 0, label: '0', pct: 0 }, { value: 50, label: '50', pct: 50 }], 'marks outside the range are dropped')
  eq(normalizeMarks([1, 5], 1, 5, (v) => `${v} replicas`), [{ value: 1, label: '1 replicas', pct: 0 }, { value: 5, label: '5 replicas', pct: 100 }], 'format labels marks that have none')
  eq(normalizeMarks(undefined, 0, 10), [], 'no marks')
}

if (failures.length) {
  console.error(failures.map((f) => `  ✗ ${f}`).join('\n'))
  process.exit(1)
}
console.log('slider logic: steps, position on the track and marks')
