/* Pance · Chart logic for FunnelChart, RadarChart, SankeyChart and StageBarChart (DDR-DS-039).
   Pure functions with no React or DOM, so tests/chart-logic.mjs runs them without a browser. */

export type FunnelStage = { label: string; value: number }
export type FunnelStep = FunnelStage & { ofFirst: number; ofPrevious: number | null }

/** Each stage as a share (0 to 1) of the first stage and of the stage before it. */
export function funnelSteps(stages: FunnelStage[]): FunnelStep[] {
  const first = stages[0]?.value ?? 0
  return stages.map((s, i) => {
    const prev = i === 0 ? null : stages[i - 1].value
    return { ...s, ofFirst: first > 0 ? s.value / first : 0, ofPrevious: prev === null ? null : prev > 0 ? s.value / prev : 0 }
  })
}

/** Where a value sits on a radar: axis 0 points straight up and the rest go clockwise. `ratio` is value / max. */
export function radarPoint(index: number, count: number, ratio: number, radius: number, cx: number, cy: number): [number, number] {
  const a = (2 * Math.PI * index) / count
  const r = radius * Math.max(0, Math.min(1, ratio))
  return [cx + r * Math.sin(a), cy - r * Math.cos(a)]
}

export type RadarIssue = 'too-few-axes' | 'too-many-axes' | 'too-many-series'

/** The limits of DDR-DS-039: 3 to 8 axes and at most 3 series. */
export function radarIssues(axes: number, series: number): RadarIssue[] {
  const out: RadarIssue[] = []
  if (axes < 3) out.push('too-few-axes')
  if (axes > 8) out.push('too-many-axes')
  if (series > 3) out.push('too-many-series')
  return out
}

/** Whole percentages of a row that always add up to 100 (largest remainder first). An empty row stays at 0. */
export function stageShares(values: number[]): number[] {
  const total = values.reduce((a, v) => a + Math.max(0, v), 0)
  if (total <= 0) return values.map(() => 0)
  const exact = values.map((v) => (Math.max(0, v) / total) * 100)
  const floor = exact.map(Math.floor)
  let left = 100 - floor.reduce((a, v) => a + v, 0)
  const order = exact.map((v, i) => [v - floor[i], i] as const).sort((a, b) => b[0] - a[0] || a[1] - b[1])
  for (const [, i] of order) { if (left <= 0) break; floor[i] += 1; left -= 1 }
  return floor
}

export type SankeyNode = { id: string; label: string }
export type SankeyLink = { source: string; target: string; value: number }
export type SankeyNodeBox = SankeyNode & { column: number; x: number; y: number; height: number; value: number; in: number; out: number }
export type SankeyLinkPath = SankeyLink & { width: number; sy: number; ty: number }
export type SankeyResult = { cycle: boolean; columns: number; nodes: SankeyNodeBox[]; links: SankeyLinkPath[] }

/** True when the links go back to a node they came from; such a flow cannot be drawn left to right. */
export function hasCycle(ids: string[], links: SankeyLink[]): boolean {
  const next = new Map(ids.map((id) => [id, [] as string[]]))
  for (const l of links) next.get(l.source)?.push(l.target)
  const state = new Map<string, 1 | 2>()
  const visit = (id: string): boolean => {
    if (state.get(id) === 1) return true
    if (state.get(id) === 2) return false
    state.set(id, 1)
    for (const t of next.get(id) ?? []) if (visit(t)) return true
    state.set(id, 2)
    return false
  }
  return ids.some((id) => visit(id))
}

/** Lays a Sankey out left to right: a node's column is its longest path from a source, node heights share one
    scale so the fullest column fills the height, and links leave and arrive stacked in the order given. */
export function sankeyLayout({ nodes, links, width, height, nodeWidth = 12, gap = 12 }: {
  nodes: SankeyNode[]; links: SankeyLink[]; width: number; height: number; nodeWidth?: number; gap?: number
}): SankeyResult {
  const ids = nodes.map((n) => n.id)
  const known = new Set(ids)
  const flows = links.filter((l) => known.has(l.source) && known.has(l.target) && l.value > 0)
  if (hasCycle(ids, flows)) return { cycle: true, columns: 0, nodes: [], links: [] }

  const column = new Map<string, number>()
  const depth = (id: string): number => {
    if (column.has(id)) return column.get(id)!
    const from = flows.filter((l) => l.target === id)
    const d = from.length ? Math.max(...from.map((l) => depth(l.source) + 1)) : 0
    column.set(id, d)
    return d
  }
  ids.forEach(depth)
  const columns = Math.max(0, ...column.values()) + 1

  const inOf = (id: string) => flows.filter((l) => l.target === id).reduce((a, l) => a + l.value, 0)
  const outOf = (id: string) => flows.filter((l) => l.source === id).reduce((a, l) => a + l.value, 0)
  const boxes: SankeyNodeBox[] = nodes.map((n) => {
    const i = inOf(n.id), o = outOf(n.id)
    return { ...n, column: column.get(n.id)!, x: 0, y: 0, height: 0, value: Math.max(i, o), in: i, out: o }
  })
  const byColumn = Array.from({ length: columns }, (_, c) => boxes.filter((b) => b.column === c))
  const scale = Math.min(...byColumn.filter((c) => c.length).map((c) => {
    const sum = c.reduce((a, b) => a + b.value, 0)
    return sum > 0 ? (height - gap * (c.length - 1)) / sum : Infinity
  }))
  const k = Number.isFinite(scale) ? Math.max(0, scale) : 0
  const step = columns > 1 ? (width - nodeWidth) / (columns - 1) : 0
  byColumn.forEach((col, c) => {
    const used = col.reduce((a, b) => a + b.value * k, 0) + gap * (col.length - 1)
    let y = Math.max(0, (height - used) / 2)
    for (const b of col) { b.x = columns > 1 ? c * step : (width - nodeWidth) / 2; b.y = y; b.height = b.value * k; y += b.height + gap }
  })

  const box = new Map(boxes.map((b) => [b.id, b]))
  const outAt = new Map(boxes.map((b) => [b.id, b.y]))
  const inAt = new Map(boxes.map((b) => [b.id, b.y]))
  const paths: SankeyLinkPath[] = flows.map((l) => ({ ...l, width: l.value * k, sy: 0, ty: 0 }))
  // Leave each source in the order of the targets' columns and positions; arrive in the order of the sources'.
  const order = (a: SankeyNodeBox, b: SankeyNodeBox) => a.column - b.column || a.y - b.y
  for (const p of [...paths].sort((a, b) => order(box.get(a.source)!, box.get(b.source)!) || order(box.get(a.target)!, box.get(b.target)!))) {
    const s = outAt.get(p.source)!, t = inAt.get(p.target)!
    p.sy = s + p.width / 2; outAt.set(p.source, s + p.width)
    p.ty = t + p.width / 2; inAt.set(p.target, t + p.width)
  }
  return { cycle: false, columns, nodes: boxes, links: paths }
}

/** Which category labels to write under an axis: one every `minGap` pixels at least, always from the first.
    The last one shows when it falls on the step or past half of it; then the label it would touch gives way. */
export function axisLabels(count: number, spacing: number, minGap: number): number[] {
  const step = spacing > 0 ? Math.max(1, Math.ceil(minGap / spacing)) : Math.max(1, count)
  const at: number[] = []
  for (let i = 0; i < count; i += step) at.push(i)
  const last = count - 1, off = last % step
  if (off > 0 && off >= Math.ceil(step / 2) && last * spacing >= minGap) { if (at.length > 1) at.pop(); at.push(last) }
  return at
}
