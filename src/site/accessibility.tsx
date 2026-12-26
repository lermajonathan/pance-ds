import { useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import { Link as RouterLink } from 'react-router'
import { CircleHalf, SlidersHorizontal, SpeakerHigh } from '@phosphor-icons/react'
import { Button, Card, CloseButton, Input, Link, Progress, SegmentedControl, SkipLink, Toggle, VisuallyHidden, useAnnounce, useTheme } from '../components'
import { IconCopy, IconGlobe, type IconType } from '../icons'
import { useI18n, type Key } from '../i18n'
import { tokens } from '../tokens'
import { CONTRAST_MODES, createContrast } from './contrast-pairs'
import { Snippet } from './get-started'
import { Page } from './showcase'
import primitives from '../../tokens/primitives.json'
import semantic from '../../tokens/semantic.json'
import components from '../../tokens/components.json'

/* ═════════════════════════════════════════════════════════════════
   Accessibility (DDR-DS-032, DDR-DS-033, DDR-DS-038)
   The pieces Pance brings for keyboard, screen readers and forced
   colours. Every sample is the real component, except the black
   Windows theme, which only the system can set.
   ═════════════════════════════════════════════════════════════════ */

function Part({ id, title, desc, children }: { id: string; title: string; desc: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`accessibility-${id}`} className="space-y-4">
      <div>
        <h2 id={`accessibility-${id}`} className="font-display text-xl font-bold tracking-tight text-ink">{title}</h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-muted">{desc}</p>
      </div>
      {children}
    </section>
  )
}

/** The wide sample first, its code or its figures beside it. */
const WIDE = 'grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]'
const Tag = ({ children }: { children: ReactNode }) => <p className="mb-3 font-mono text-11 uppercase tracking-[0.16em] text-ink-muted">{children}</p>

/** Draws the focus ring on a control that does not have focus, from the same token. */
const Ringed = ({ className = 'rounded-(--pance-button-radius)', children }: { className?: string; children: ReactNode }) => (
  <span className={`inline-flex shadow-(--pance-focus-ring) ${className}`}>{children}</span>
)

/** What a screen reader says, written out for people who are not using one. */
const Spoken = ({ children }: { children: ReactNode }) => (
  <p className="flex min-h-10 items-center gap-2.5 rounded-lg border border-line-soft bg-canvas px-3 py-2 text-sm text-ink">
    <SpeakerHigh size={16} aria-hidden="true" className="shrink-0 text-ink-muted" />
    <span>{children}</span>
  </p>
)

/* The colours Windows uses in its black contrast theme. They are not Pance tokens: the system sets them. */
const BLACK = tokens.color.black, WHITE = tokens.color.white, HIGHLIGHT = '#1aebff'

function BlackTheme() {
  const { t } = useI18n()
  const edge: CSSProperties = { border: `1px solid ${WHITE}` }
  return (
    <div aria-hidden="true" className="flex flex-wrap items-center gap-5 text-sm font-medium">
      <span className="inline-flex h-10 items-center rounded-(--pance-button-radius) px-4 font-semibold" style={edge}>{t('accessibility.focus.save')}</span>
      <span className="inline-flex rounded-xl p-1" style={edge}>
        <span className="rounded-lg px-3 py-1.5" style={{ background: HIGHLIGHT, color: BLACK }}>{t('accessibility.forced.list')}</span>
        <span className="px-3 py-1.5">{t('accessibility.forced.board')}</span>
      </span>
      <span className="inline-flex h-6 w-11 items-center justify-end rounded-full px-0.5" style={{ ...edge, background: HIGHLIGHT }}><span className="size-4 rounded-full" style={{ background: BLACK }} /></span>
      <span className="block h-2.5 w-32 overflow-hidden rounded-full" style={edge}><span className="block h-full w-2/3" style={{ background: HIGHLIGHT }} /></span>
    </div>
  )
}

const NEXT: { page: string; label: Key; body: Key; Icon: IconType }[] = [
  { page: 'contrast', label: 'nav.contrast', body: 'accessibility.more.contrast', Icon: CircleHalf },
  { page: 'modes', label: 'nav.modes', body: 'accessibility.more.modes', Icon: SlidersHorizontal },
  { page: 'rtl', label: 'nav.rtl', body: 'accessibility.more.rtl', Icon: IconGlobe },
]

export function AccessibilityPage() {
  const { t, lang, path } = useI18n()
  const { brand } = useTheme()
  const announce = useAnnounce()
  const [alerts, setAlerts] = useState(true)
  const [said, setSaid] = useState('')
  const [view, setView] = useState<'list' | 'board'>('list')
  const rings = useMemo(() => {
    const c = createContrast({ primitives, semantic, components }, brand)
    return CONTRAST_MODES.map((mode) => ({ mode, ratio: c.ratio('color.focus.inner', 'color.bg.surface', mode) }))
  }, [brand])
  const fmt = useMemo(() => new Intl.NumberFormat(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 }), [lang])

  const copyLink = async () => {
    let message = t('accessibility.announce.copied')
    let ok = true
    try { await navigator.clipboard.writeText(window.location.href) } catch { ok = false; message = t('accessibility.announce.failed') }
    announce(message, ok ? 'polite' : 'assertive')
    setSaid(message)
  }

  return (
    <Page eyebrow={t('nav.group.foundations')} title={t('nav.accessibility')} lead={t('accessibility.lead')}>
      <Part id="focus" title={t('accessibility.focus.title')} desc={t('accessibility.focus.desc')}>
        <div className={WIDE}>
          <Card className="flex min-w-0 flex-col justify-between gap-5 p-6">
            <div className="flex flex-wrap items-center gap-5">
              <Ringed><Button>{t('accessibility.focus.save')}</Button></Ringed>
              <Ringed><Button variant="outlined">{t('accessibility.focus.cancel')}</Button></Ringed>
              <Ringed className="w-40 rounded-(--pance-input-radius) [&>*]:w-full"><Input defaultValue={t('accessibility.focus.value')} aria-label={t('accessibility.focus.field')} /></Ringed>
              <Ringed className="rounded-full"><Toggle on={alerts} onChange={setAlerts} label={t('accessibility.focus.toggle')} /></Ringed>
              <Ringed className="rounded-sm text-sm"><Link href="#accessibility-focus">{t('accessibility.focus.link')}</Link></Ringed>
            </div>
            <p className="text-13 leading-relaxed text-ink-muted">{t('accessibility.focus.note')}</p>
          </Card>
          <Card className="min-w-0 p-5">
            <h3 className="text-sm font-semibold text-ink">{t('accessibility.focus.ratio')}</h3>
            <dl className="mt-2 divide-y divide-line-soft">
              {rings.map((r) => (
                <div key={r.mode} className="flex justify-between gap-4 py-1.5 text-13">
                  <dt className="text-ink-soft">{t(`contrast.mode.${r.mode}`)}</dt>
                  <dd className="font-mono font-semibold tabular-nums text-ink">{fmt.format(r.ratio)}:1</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-xs leading-relaxed text-ink-muted">{t('accessibility.focus.ratioNote')}</p>
          </Card>
        </div>
      </Part>

      <Part id="skip" title={t('accessibility.skip.title')} desc={t('accessibility.skip.desc')}>
        <div className={WIDE}>
          <Card className="min-w-0 p-6">
            <div className="relative h-full min-h-32 overflow-hidden rounded-xl border border-line bg-ground">
              <div className="h-11 border-b border-line bg-surface" />
              <SkipLink href="#accessibility-skip-target" className="not-sr-only! absolute! start-4! top-3.5! rounded-lg! bg-surface! px-4! py-2.5! text-sm font-semibold text-ink shadow-(--pance-focus-ring)!" />
              <p id="accessibility-skip-target" className="pance-focus absolute start-4 top-20 rounded-md px-1 text-13 text-ink-muted">{t('accessibility.skip.main')}</p>
            </div>
          </Card>
          <Snippet label="SkipLink" code={'<SkipLink />\n<Header />\n<main id="main">\n  …\n</main>'} />
        </div>
      </Part>

      <Part id="hidden" title={t('accessibility.hidden.title')} desc={t('accessibility.hidden.desc')}>
        <div className={WIDE}>
          <Card className="grid min-w-0 gap-5 p-6 sm:grid-cols-2">
            <div>
              <Tag>{t('accessibility.hidden.seen')}</Tag>
              <Button variant="outlined">{t('accessibility.hidden.all')} <VisuallyHidden>{t('accessibility.hidden.what')}</VisuallyHidden></Button>
            </div>
            <div>
              <Tag>{t('accessibility.hidden.heard')}</Tag>
              <Spoken>{t('accessibility.hidden.spoken')}</Spoken>
            </div>
          </Card>
          <Snippet label="VisuallyHidden" code={`<Button>\n  ${t('accessibility.hidden.all')}\n  <VisuallyHidden>\n    ${t('accessibility.hidden.what')}\n  </VisuallyHidden>\n</Button>`} />
        </div>
      </Part>

      <Part id="announce" title={t('accessibility.announce.title')} desc={t('accessibility.announce.desc')}>
        <div className={WIDE}>
          <Card className="grid min-w-0 gap-5 p-6 sm:grid-cols-2">
            <div>
              <Tag>{t('accessibility.announce.try')}</Tag>
              <Button Icon={IconCopy} onClick={copyLink}>{t('accessibility.announce.copy')}</Button>
            </div>
            <div>
              <Tag>{t('accessibility.announce.said')}</Tag>
              <Spoken>{said || <span className="text-ink-muted">{t('accessibility.announce.waiting')}</span>}</Spoken>
            </div>
          </Card>
          <Snippet label="useAnnounce" code={`const announce = useAnnounce()\n\nannounce('${t('accessibility.announce.copied')}')`} />
        </div>
      </Part>

      <Part id="close" title={t('accessibility.close.title')} desc={t('accessibility.close.desc')}>
        <div className={WIDE}>
          <Card className="grid min-w-0 gap-5 p-6 sm:grid-cols-2">
            <div>
              <Tag>md, 32 px</Tag>
              <div className="flex items-center gap-3"><CloseButton label={t('accessibility.close.name')} className="border border-line" /><p className="text-13 text-ink-muted">{t('accessibility.close.md')}</p></div>
            </div>
            <div>
              <Tag>sm, 24 px</Tag>
              <div className="flex min-h-8 items-center gap-3"><CloseButton size="sm" label={t('accessibility.close.dismiss')} className="border border-line" /><p className="text-13 text-ink-muted">{t('accessibility.close.sm')}</p></div>
            </div>
          </Card>
          <Snippet label="CloseButton" code={`<CloseButton\n  size="sm"\n  label="${t('accessibility.close.dismiss')}"\n  onClick={dismiss}\n/>`} />
        </div>
      </Part>

      <Part id="forced" title={t('accessibility.forced.title')} desc={t('accessibility.forced.desc')}>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="min-w-0 p-6">
            <Tag>{t('accessibility.forced.normal')}</Tag>
            <div className="flex flex-wrap items-center gap-5">
              <Button>{t('accessibility.focus.save')}</Button>
              <SegmentedControl
                size="sm"
                label={t('accessibility.forced.view')}
                value={view}
                onChange={setView}
                options={[{ value: 'list', label: t('accessibility.forced.list') }, { value: 'board', label: t('accessibility.forced.board') }]}
              />
              <Toggle on={alerts} onChange={setAlerts} label={t('accessibility.focus.toggle')} />
              <div className="w-32"><Progress value={66} label={t('accessibility.forced.progress')} /></div>
            </div>
          </Card>
          <div className="min-w-0 rounded-2xl p-6 [forced-color-adjust:none]" style={{ background: BLACK, color: WHITE, border: `1px solid ${WHITE}` }}>
            <p className="mb-3 font-mono text-11 uppercase tracking-[0.16em]">{t('accessibility.forced.black')}</p>
            <BlackTheme />
          </div>
        </div>
      </Part>

      <Part id="more" title={t('accessibility.more.title')} desc={t('accessibility.more.desc')}>
        <ul className="grid gap-4 md:grid-cols-3">
          {NEXT.map(({ page, label, body, Icon }) => (
            <li key={page} className="min-w-0">
              <RouterLink to={path(page)} className="pance-focus flex h-full items-center gap-3.5 rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-primary-border">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary-fg"><Icon size={20} aria-hidden="true" /></span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-ink">{t(label)}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-ink-muted">{t(body)}</span>
                </span>
              </RouterLink>
            </li>
          ))}
        </ul>
      </Part>
    </Page>
  )
}
