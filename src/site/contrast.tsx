import { useMemo } from 'react'
import { Card, VisuallyHidden, useTheme } from '../components'
import { IconAlert, IconCheck } from '../icons'
import { useI18n, type Key } from '../i18n'
import { Page } from './showcase'
import primitives from '../../tokens/primitives.json'
import semantic from '../../tokens/semantic.json'
import components from '../../tokens/components.json'
import { CONTRAST_MODES, TEXT, contrastRows, type ContrastGroup, type ContrastRow } from './contrast-pairs'

/* ═════════════════════════════════════════════════════════════════
   Contrast pairs (DDR-DS-032)
   Built at render time from the token files and the same pair list that
   tests/contrast.mjs blocks on, so the page cannot drift from the test.
   ═════════════════════════════════════════════════════════════════ */

const GROUPS: ContrastGroup[] = ['intents', 'text', 'controls', 'dataviz', 'components', 'buttons', 'badges']
const cssVar = (path: string) => `var(--pance-${path.replace(/\./g, '-')})`

function Sample({ row }: { row: ContrastRow }) {
  const text = row.min === TEXT
  return (
    <span aria-hidden className="inline-grid h-8 w-12 place-items-center rounded-md border border-line-soft font-display text-sm font-bold" style={{ background: cssVar(row.bg), color: cssVar(row.fg) }}>
      {text ? 'Aa' : <span className="size-3.5 rounded-sm" style={{ background: cssVar(row.fg) }} />}
    </span>
  )
}

export function ContrastPage() {
  const { t, lang } = useI18n()
  const { brand } = useTheme()
  const rows = useMemo(() => contrastRows({ primitives, semantic, components }, brand), [brand])
  const fmt = useMemo(() => new Intl.NumberFormat(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 }), [lang])
  const ratio = (n: number) => `${fmt.format(n)}:1`
  const minimum = (n: number) => new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(n)

  return (
    <Page eyebrow={t('nav.group.foundations')} title={t('nav.contrast')} lead={t('contrast.lead')}>
      <section aria-labelledby="contrast-read" className="space-y-4">
        <div>
          <h2 id="contrast-read" className="font-display text-xl font-bold tracking-tight text-ink">{t('contrast.read.title')}</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-muted">{t('contrast.read.desc')}</p>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">{t('contrast.read.sample')}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CONTRAST_MODES.map((m) => {
            const pass = rows.filter((r) => r.modes[m].pass).length
            return (
              <Card key={m} className="p-5">
                <p className="text-sm text-ink-muted">{t(`contrast.mode.${m}` as Key)}</p>
                <p className="mt-1 font-display text-2xl font-extrabold tabular-nums text-ink">{t('contrast.summary.value', { pass, total: rows.length })}</p>
                <p className="mt-1 text-xs text-ink-muted">{t('contrast.summary.title')}</p>
              </Card>
            )
          })}
        </div>
      </section>

      {GROUPS.map((g) => {
        const list = rows.filter((r) => r.group === g)
        if (!list.length) return null
        const group = t(`contrast.group.${g}` as Key)
        return (
          <section key={g} aria-labelledby={`contrast-${g}`} className="space-y-4">
            <h2 id={`contrast-${g}`} className="font-display text-xl font-bold tracking-tight text-ink">{group}</h2>
            <Card>
              {/* A focusable, named region so keyboard users can scroll the table on narrow screens (WCAG 2.1.1). */}
              <div tabIndex={0} role="region" aria-label={t('contrast.caption', { group })} className="pance-focus overflow-x-auto rounded-2xl">
                <table className="w-full border-collapse text-start text-sm">
                  <caption className="sr-only">{t('contrast.caption', { group })}</caption>
                  <thead>
                    <tr className="border-b border-line">
                      <th scope="col" className="px-4 py-3 text-start font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted">{t('contrast.col.pair')}</th>
                      <th scope="col" className="px-4 py-3 text-start font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted">{t('contrast.col.sample')}</th>
                      {CONTRAST_MODES.map((m) => (
                        <th key={m} scope="col" className="px-4 py-3 text-end font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted">{t(`contrast.mode.${m}` as Key)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {list.map((r) => (
                      <tr key={`${r.fg}|${r.bg}`} className="border-b border-line-soft last:border-0">
                        <th scope="row" className="px-4 py-2.5 text-start font-normal">
                          <span dir="ltr" className="block font-mono text-xs text-ink">{r.fg}</span>
                          <span dir="ltr" className="block font-mono text-xs text-ink-muted">{t('contrast.on')} {r.bg}</span>
                        </th>
                        <td className="px-4 py-2.5"><Sample row={r} /></td>
                        {CONTRAST_MODES.map((m) => {
                          const c = r.modes[m]
                          return (
                            <td key={m} className="whitespace-nowrap px-4 py-2.5 text-end">
                              <span className={`inline-flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums ${c.pass ? 'text-ink' : 'text-danger-fg'}`}>
                                {c.pass ? <IconCheck aria-hidden className="size-4 text-success-fg" /> : <IconAlert aria-hidden className="size-4" />}
                                {ratio(c.ratio)}
                                <VisuallyHidden>{c.pass ? t('contrast.pass') : t('contrast.fail')}</VisuallyHidden>
                              </span>
                              <span className="block text-xs text-ink-muted">{t('contrast.col.min', { min: minimum(c.min) })}</span>
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </section>
        )
      })}
    </Page>
  )
}
