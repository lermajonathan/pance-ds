import { useMemo } from 'react'
import { SlidersHorizontal } from '@phosphor-icons/react'
import { Badge, Button, Card, DataTable, Field, IconButton, Input, Popover, SegmentedControl, Tooltip, useTheme, type BrandTheme, type Column, type Density, type Severity } from '../components'
import { IconPlus, IconSearch } from '../icons'
import { useI18n, type Key } from '../i18n'
import { Page } from './showcase'
import primitives from '../../tokens/primitives.json'
import components from '../../tokens/components.json'

/* ═════════════════════════════════════════════════════════════════
   Density and brand themes (DDR-DS-041)
   The table of values and the luminance targets are read from the
   token files, so the page cannot drift from what ships.
   ═════════════════════════════════════════════════════════════════ */

type Tok = { $value: string; $extensions?: { 'pance.modes'?: Record<string, string> } }
const tree = { ...(primitives as Record<string, unknown>), ...(components as Record<string, unknown>) }
const get = (path: string) => path.split('.').reduce<unknown>((n, k) => (n as Record<string, unknown> | undefined)?.[k], tree) as Tok | undefined
const toPx = (v: string | undefined, depth = 0): number => {
  const m = v?.match(/^\{([^}]+)\}$/)
  return m && depth < 10 ? toPx(get(m[1])?.$value, depth + 1) : parseFloat(v ?? '')
}
const ROWS: string[][] = [
  ['button.size.sm.height', 'input.size.sm.height'],
  ['button.size.md.height', 'input.size.md.height'],
  ['button.size.lg.height', 'input.size.lg.height'],
  ['button.size.md.padding-x'],
  ['segmented-control.height.md'],
  ['modal.padding', 'metric-card.padding'],
  ['panel.header-padding-x', 'panel.header-padding-y'],
  ['data-table.cell-padding-y'],
  ['field.gap'],
]
const valueFor = (paths: string[], level: Density) => [...new Set(paths.map((p) => {
  const t = get(p)
  const v = level === 'default' ? t?.$value : t?.$extensions?.['pance.modes']?.[level]
  return toPx(v)
}))].join(' / ')

const STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] as const
const luminance = (hex: string) => {
  const ch = (i: number) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
  return 0.2126 * ch(1) + 0.7152 * ch(3) + 0.0722 * ch(5)
}
const ramp = (name: 'aqua' | 'indigo') => STEPS.map((s) => get(`color.${name}.${s}`)?.$value ?? '#000000')

type Stream = { id: string; name: string; status: 'active' | 'paused' | 'error' }
const STREAMS: Stream[] = [
  { id: 's1', name: 'Ingest', status: 'active' },
  { id: 's2', name: 'Invoices', status: 'paused' },
  { id: 's3', name: 'Mail', status: 'active' },
  { id: 's4', name: 'Payments', status: 'error' },
]
const TONE: Record<Stream['status'], Severity> = { active: 'success', paused: 'secondary', error: 'danger' }

function Controls() {
  const { t } = useI18n()
  const { density, setDensity, brand, setBrand } = useTheme()
  return (
    <div data-pance-modes-controls="" className="flex flex-wrap items-end gap-6">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold text-ink">{t('modes.density')}</span>
        <SegmentedControl<Density>
          label={t('modes.density')}
          value={density}
          onChange={setDensity}
          options={(['compact', 'default', 'comfortable'] as const).map((d) => ({ value: d, label: t(`modes.density.${d}`) }))}
        />
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold text-ink">{t('modes.brand')}</span>
        <SegmentedControl<BrandTheme>
          label={t('modes.brand')}
          value={brand}
          onChange={setBrand}
          options={(['aqua', 'indigo'] as const).map((b) => ({ value: b, label: t(`modes.brand.${b}`) }))}
        />
      </div>
    </div>
  )
}

/** Header control: density and brand for the whole docs site, under a View button next to the theme switch. */
export function ViewMenu() {
  const { t } = useI18n()
  return (
    <Popover
      align="end"
      title={t('modes.view')}
      trigger={
        <Tooltip label={t('modes.view')} placement="bottom">
          <IconButton Icon={SlidersHorizontal} label={t('modes.view')} />
        </Tooltip>
      }
    >
      <Controls />
    </Popover>
  )
}

function Demo() {
  const { t } = useI18n()
  const columns = useMemo<Column<Stream>[]>(() => [
    { key: 'name', header: t('modes.demo.name') },
    { key: 'status', header: t('modes.demo.status'), align: 'end', render: (r) => <Badge severity={TONE[r.status]} size="sm" dot>{t(`modes.demo.${r.status}`)}</Badge> },
  ], [t])
  return (
    <Card className="flex min-w-0 flex-col gap-4 p-(--pance-card-padding)">
      <div data-pance-modes-demo="" className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-48 flex-1">
            <Input Icon={IconSearch} placeholder={t('modes.demo.search')} aria-label={t('modes.demo.search')} />
          </div>
          <Button Icon={IconPlus} data-pance-modes-button="">{t('modes.demo.new')}</Button>
        </div>
        <DataTable columns={columns} rows={STREAMS} rowKey={(r) => r.id} rowLabel={(r) => r.name} caption={t('modes.demo.caption')} headingLevel={3} />
        <Field label={t('modes.demo.field')}>
          <Input defaultValue={t('modes.demo.fieldValue')} />
        </Field>
      </div>
    </Card>
  )
}

const SNIPPETS = [
  { key: 'modes.use.page', code: '<html data-density="compact" data-brand="indigo">' },
  { key: 'modes.use.section', code: '<section data-density="compact">\n  <DataTable … />\n</section>' },
  { key: 'modes.use.react', code: "<ThemeProvider defaultDensity=\"compact\">\n  …\n</ThemeProvider>\n\nconst { density, setDensity, brand, setBrand } = useTheme()" },
] as const

export function ModesPage() {
  const { t } = useI18n()
  const aqua = ramp('aqua'), indigo = ramp('indigo')
  return (
    <Page eyebrow={t('nav.group.foundations')} title={t('nav.modes')} lead={t('modes.lead')}>
      <section aria-labelledby="modes-try" className="space-y-4">
        <div>
          <h2 id="modes-try" className="font-display text-xl font-bold tracking-tight text-ink">{t('modes.try.title')}</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-muted">{t('modes.try.desc')}</p>
        </div>
        <Controls />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <Demo />
          <div data-density="compact" data-pance-modes-nested="" className="flex min-w-0 flex-col gap-3 self-start rounded-2xl border border-dashed border-line-strong bg-canvas p-(--pance-card-padding)">
            <h3 className="text-sm font-semibold text-ink">{t('modes.nested.title')}</h3>
            <p className="text-sm leading-relaxed text-ink-muted">{t('modes.nested.desc')}</p>
            <div><Button size="md" severity="secondary" variant="outlined" data-pance-modes-button="">{t('modes.nested.button')}</Button></div>
          </div>
        </div>
      </section>

      <section aria-labelledby="modes-density" className="space-y-4">
        <div>
          <h2 id="modes-density" className="font-display text-xl font-bold tracking-tight text-ink">{t('modes.density.title')}</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-muted">{t('modes.density.desc')}</p>
        </div>
        <Card>
          <div tabIndex={0} role="region" aria-label={t('modes.density.table')} className="pance-focus overflow-x-auto rounded-2xl">
          <table className="w-full border-collapse text-start text-sm">
            <thead>
              <tr className="border-b border-line">
                {[t('modes.density.token'), t('modes.density.compact'), t('modes.density.default'), t('modes.density.comfortable')].map((h) => (
                  <th key={h} scope="col" className="px-4 py-3 text-start font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((paths) => (
                <tr key={paths[0]} className="border-b border-line-soft last:border-0">
                  <th scope="row" className="px-4 py-2.5 text-start font-mono text-xs font-medium text-ink">{paths.join(' · ')}</th>
                  {(['compact', 'default', 'comfortable'] as const).map((d) => <td key={d} className="px-4 py-2.5 font-mono text-ink-soft">{valueFor(paths, d)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </Card>
        <Card className="p-5">
          <h3 className="mb-3 text-sm font-semibold text-ink">{t('modes.density.when')}</h3>
          <ul className="space-y-2 ps-5 text-sm leading-relaxed text-ink-soft [list-style:disc]">
            <li>{t('modes.density.whenCompact')}</li>
            <li>{t('modes.density.whenDefault')}</li>
            <li>{t('modes.density.whenComfortable')}</li>
            <li>{t('modes.density.prop')}</li>
          </ul>
        </Card>
      </section>

      <section aria-labelledby="modes-brand" className="space-y-4">
        <div>
          <h2 id="modes-brand" className="font-display text-xl font-bold tracking-tight text-ink">{t('modes.brand.title')}</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-muted">{t('modes.brand.desc')}</p>
        </div>
        <Card className="space-y-3 p-5">
          {([['aqua', aqua], ['indigo', indigo]] as const).map(([name, colours]) => (
            <div key={name} className="space-y-1.5">
              <p className="text-sm font-semibold text-ink">{t(`modes.brand.${name}`)}</p>
              <div aria-hidden="true" className="flex overflow-hidden rounded-lg">
                {colours.map((c, i) => <span key={i} className="h-6 flex-1" style={{ background: c }} />)}
              </div>
            </div>
          ))}
          <p className="text-sm leading-relaxed text-ink-soft">{t('modes.brand.same')}</p>
        </Card>
      </section>

      <section aria-labelledby="modes-use" className="space-y-4">
        <div>
          <h2 id="modes-use" className="font-display text-xl font-bold tracking-tight text-ink">{t('modes.use.title')}</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-muted">{t('modes.use.desc')}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {SNIPPETS.map((s) => (
            <Card key={s.key} className="min-w-0 p-5">
              <p className="mb-2 text-sm font-semibold text-ink">{t(s.key)}</p>
              <pre tabIndex={0} dir="ltr" className="pance-focus overflow-x-auto rounded-lg bg-ground p-3 text-start font-mono text-xs leading-relaxed text-ink-soft">{s.code}</pre>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="modes-add" className="space-y-4">
        <div>
          <h2 id="modes-add" className="font-display text-xl font-bold tracking-tight text-ink">{t('modes.add.title')}</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-muted">{t('modes.add.desc')}</p>
        </div>
        <Card className="p-5">
          <ol className="space-y-2 ps-5 text-sm leading-relaxed text-ink-soft [list-style:decimal]">
            {([1, 2, 3, 4] as const).map((n) => <li key={n}>{t(`modes.add.${n}`)}</li>)}
          </ol>
        </Card>
        <Card>
          <div tabIndex={0} role="region" aria-label={t('modes.add.table')} className="pance-focus overflow-x-auto rounded-2xl">
          <table className="w-full border-collapse text-start text-sm">
            <thead>
              <tr className="border-b border-line">
                {[t('modes.add.step'), t('modes.add.aqua'), t('modes.add.target')].map((h) => (
                  <th key={h} scope="col" className="px-4 py-3 text-start font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {STEPS.map((s, i) => (
                <tr key={s} className="border-b border-line-soft last:border-0">
                  <th scope="row" className="px-4 py-2 text-start font-mono font-medium text-ink">{s}</th>
                  <td className="px-4 py-2 font-mono text-ink-soft"><span aria-hidden="true" className="me-2 inline-block size-3 rounded-sm align-middle" style={{ background: aqua[i] }} />{aqua[i]}</td>
                  <td className="px-4 py-2 font-mono text-ink-soft">{luminance(aqua[i]).toFixed(3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </Card>
      </section>
    </Page>
  )
}
