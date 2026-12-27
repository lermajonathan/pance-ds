// Chart logic for the funnel, radar, Sankey and stage bar charts (framework-free, so it runs without a browser).
// The shares, positions and the Sankey layout are pure functions in src/components/chart-logic.ts.
// The keyboard and ARIA behaviour of the charts themselves is in tests/keyboard.mjs.
const failures = []
const check = (ok, msg) => { if (!ok) failures.push(msg) }
const eq = (got, want, msg) => check(JSON.stringify(got) === JSON.stringify(want), `${msg}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`)
const near = (got, want, msg, tol = 0.01) => check(Math.abs(got - want) <= tol, `${msg}: got ${got}, want ${want}`)

let m = null
try { m = await import('../src/components/chart-logic.ts') } catch (e) { check(false, `src/components/chart-logic.ts cannot be imported: ${e.message.split('\n')[0]}`) }

if (m) {
  const { funnelSteps, radarPoint, radarIssues, stageShares, hasCycle, sankeyLayout, axisLabels } = m

  // axisLabels: which category labels fit under the axis without touching
  check(typeof axisLabels === 'function', 'chart-logic must export axisLabels')
  if (axisLabels) {
    eq(axisLabels(6, 60, 44), [0, 1, 2, 3, 4, 5], 'with room, every label shows')
    eq(axisLabels(6, 28, 44), [0, 2, 5], 'the last label takes the place of the one it would touch')
    eq(axisLabels(7, 28, 44), [0, 2, 4, 6], 'when the last label is on the step, nothing changes')
    eq(axisLabels(12, 20, 64), [0, 4, 11], 'labels never sit closer than the gap')
    eq(axisLabels(1, 0, 44), [0], 'one label')
    for (let n = 1; n < 30; n++) for (const s of [9, 17, 28, 43, 70]) { const at = axisLabels(n, s, 44); check(at[0] === 0 && at.every((x, i) => i === 0 || (x - at[i - 1]) * s >= 44), `labels ${at} at ${s}px are closer than 44px`) }
  }

  // funnelSteps: each stage as a share of the first one and of the one before it
  const f = funnelSteps([{ label: 'Visits', value: 1000 }, { label: 'Sign-ups', value: 400 }, { label: 'Paid', value: 100 }])
  eq(f.map((s) => s.label), ['Visits', 'Sign-ups', 'Paid'], 'funnel keeps the stage order')
  eq(f.map((s) => s.ofFirst), [1, 0.4, 0.1], 'share of the first stage')
  eq(f.map((s) => s.ofPrevious), [null, 0.4, 0.25], 'share of the stage before; the first stage has none')
  eq(funnelSteps([{ label: 'A', value: 0 }, { label: 'B', value: 0 }]).map((s) => [s.ofFirst, s.ofPrevious]), [[0, null], [0, 0]], 'a first stage of 0 gives 0, not NaN')

  // radarPoint: axis 0 points straight up, the rest go clockwise
  const top = radarPoint(0, 4, 1, 100, 150, 150)
  near(top[0], 150, 'axis 0 x'); near(top[1], 50, 'axis 0 is straight up')
  const right = radarPoint(1, 4, 1, 100, 150, 150)
  near(right[0], 250, 'axis 1 of 4 is to the right'); near(right[1], 150, 'axis 1 y')
  const half = radarPoint(2, 4, 0.5, 100, 150, 150)
  near(half[0], 150, 'half value on axis 2 x'); near(half[1], 200, 'half value on axis 2 is half way down')

  // radarIssues: the limits from DDR-DS-039
  eq(radarIssues(6, 2), [], 'six axes and two series are fine')
  eq(radarIssues(2, 1), ['too-few-axes'], 'fewer than 3 axes')
  eq(radarIssues(9, 4), ['too-many-axes', 'too-many-series'], 'more than 8 axes and more than 3 series')

  // stageShares: whole percentages that always add up to 100
  eq(stageShares([1, 1, 1]), [34, 33, 33], 'thirds add up to 100, the largest remainder goes first')
  eq(stageShares([10, 25, 45, 20]), [10, 25, 45, 20], 'exact shares stay')
  eq(stageShares([0, 0]), [0, 0], 'an empty row stays empty')
  eq(stageShares([3, 0, 1]), [75, 0, 25], 'zeros stay zero')

  // hasCycle: the Sankey draws left to right, so a cycle cannot be laid out
  const ids = ['a', 'b', 'c']
  eq(hasCycle(ids, [{ source: 'a', target: 'b', value: 1 }, { source: 'b', target: 'c', value: 1 }]), false, 'a chain has no cycle')
  eq(hasCycle(ids, [{ source: 'a', target: 'b', value: 1 }, { source: 'b', target: 'a', value: 1 }]), true, 'a link back is a cycle')
  eq(hasCycle(ids, [{ source: 'c', target: 'c', value: 1 }]), true, 'a link to itself is a cycle')

  // sankeyLayout: columns by longest path, heights by value, links stacked in order
  const nodes = [{ id: 'org', label: 'Organic' }, { id: 'ads', label: 'Ads' }, { id: 'trial', label: 'Trial' }, { id: 'paid', label: 'Paid' }, { id: 'lost', label: 'Lost' }]
  const links = [
    { source: 'org', target: 'trial', value: 60 }, { source: 'ads', target: 'trial', value: 40 },
    { source: 'trial', target: 'paid', value: 30 }, { source: 'trial', target: 'lost', value: 70 },
  ]
  const L = sankeyLayout({ nodes, links, width: 400, height: 220, nodeWidth: 10, gap: 20 })
  const n = Object.fromEntries(L.nodes.map((x) => [x.id, x]))
  eq(L.cycle, false, 'no cycle reported')
  eq([n.org.column, n.ads.column, n.trial.column, n.paid.column, n.lost.column], [0, 0, 1, 2, 2], 'columns follow the longest path from a source')
  eq([n.org.x, n.trial.x, n.paid.x], [0, 195, 390], 'columns spread across the width; the last one ends at the right edge')
  eq([n.trial.in, n.trial.out, n.trial.value], [100, 100, 100], 'a node knows what comes in and goes out')
  eq([n.org.in, n.org.out, n.org.value], [0, 60, 60], 'a source has nothing coming in')
  near(n.org.height + 20 + n.ads.height, 220, 'the fullest column fills the height with its gaps')
  near(n.org.height / n.ads.height, 1.5, 'node heights are proportional to their value')
  near(n.trial.height, n.org.height + n.ads.height, 'the same scale is used in every column')
  check(L.nodes.every((x) => x.y >= -0.01 && x.y + x.height <= 220.01), 'every node stays inside the height')
  check(n.ads.y > n.org.y, 'nodes keep the order they were given in')
  const out = L.links.filter((x) => x.source === 'trial')
  near(out[0].width, n.trial.height * 0.3, 'a link is as thick as its share of the node')
  near(out[0].sy, n.trial.y + out[0].width / 2, 'the first link leaves from the top of its source')
  near(out[1].sy, n.trial.y + out[0].width + out[1].width / 2, 'the next link leaves below it')
  const into = L.links.filter((x) => x.target === 'trial')
  near(into[1].ty, n.trial.y + into[0].width + into[1].width / 2, 'links arrive stacked in the order of their sources')
  eq(sankeyLayout({ nodes, links: [...links, { source: 'lost', target: 'org', value: 5 }], width: 400, height: 220 }).cycle, true, 'a cycle is reported and not laid out')
}

// Numbers a component writes on its own follow the language of the labels, never the browser.
let nt = null
try { nt = await import('../src/components/number-text.ts') } catch (e) { check(false, `src/components/number-text.ts cannot be imported: ${e.message.split('\n')[0]}`) }
if (nt) {
  const { numberText, compactText } = nt
  const plain = (s) => s.replace(/\s/g, ' ')
  eq(numberText(4200, 'en-US'), '4,200', 'thousands in English')
  eq(numberText(4200, 'es-CO'), '4.200', 'thousands in Spanish')
  eq(numberText(1.5, 'es-CO', { maximumFractionDigits: 1 }), '1,5', 'decimals in Spanish')
  eq(numberText(1234.5, 'not a locale'), '1,234.5', 'a locale that does not exist falls back to English instead of breaking the chart')
  eq(compactText(2500, 'en-US'), '2.5K', 'short thousands in English')
  eq(plain(compactText(2500, 'es-CO')), '2,5 K', 'short thousands in Spanish')
  eq(plain(compactText(18200, 'es-CO')), '18,2 K', 'one axis writes thousands with the same letter')
  eq(compactText(12, 'en-US'), '12', 'small numbers stay whole')
}
const src = (await import('node:fs')).readFileSync(new URL('../src/components/charts.tsx', import.meta.url), 'utf8')
check(!/toLocaleString\(\)|toLocaleString\(undefined|NumberFormat\(undefined|NumberFormat\(\)/.test(src), 'charts.tsx formats a number with the language of the browser; use number-text.ts with labels.locale')
check(/<div [^\n]*relative w-full min-w-0[^\n]*\n\s*<svg[^\n]*absolute/.test(src.slice(src.indexOf('export function ScatterChart'))), 'the ScatterChart drawing must not hold its column open: it starts at 600 px and a narrow page would run off the screen')

if (failures.length) {
  console.error(failures.map((f) => `  ✗ ${f}`).join('\n'))
  console.error(`\n${failures.length} chart logic checks failed`)
  process.exit(1)
}
console.log('✓ chart logic: all checks passed')
