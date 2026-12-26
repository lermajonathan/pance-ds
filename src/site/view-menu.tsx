import { useId, type ReactNode } from 'react'
import { CaretDown, SlidersHorizontal } from '@phosphor-icons/react'
import { Popover, SegmentedControl, ThemeToggle, Toggle, Tooltip, useTheme, type BrandTheme, type Density } from '../components'
import { useI18n, type Key } from '../i18n'
import type { IconType } from '../icons'
import { DirectionControl } from './direction'
import { LanguageSwitch } from './language-switch'

/* Each brand option carries its own colour, so the choice is not only a word. */
const dot = (color: string) => function BrandDot() {
  return <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
} as unknown as IconType
const BRANDS: { value: BrandTheme; key: Key; Icon: IconType }[] = [
  { value: 'aqua', key: 'modes.brand.aqua', Icon: dot('var(--pance-color-aqua-600)') },
  { value: 'indigo', key: 'modes.brand.indigo', Icon: dot('var(--pance-color-indigo-600)') },
]
const DENSITIES: Density[] = ['compact', 'default', 'comfortable']

/* A segmented control as wide as the menu, its options sharing the room. */
const FULL = '[&_[role=radiogroup]]:flex [&_[role=radiogroup]]:w-full [&_[data-pance-segment]]:flex-auto [&_[data-pance-segment]]:justify-center'

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-13 font-medium text-ink-soft">{label}</p>
      <div className={`${FULL} [&>span]:flex [&>span>span]:flex [&>span>span]:w-full`}>{children}</div>
    </div>
  )
}

function Row({ label, id, children }: { label: string; id?: string; children: ReactNode }) {
  return (
    <div className="flex min-h-10 items-center justify-between gap-3">
      <span id={id} className="text-13 font-medium text-ink-soft">{label}</span>
      {children}
    </div>
  )
}

/** Header control for how the whole docs site looks: density, brand, contrast and text direction, all laid out
 *  when it opens. In the narrow bar (`mobile`) it also holds theme and language, which have no room of their own. */
export function ViewMenu({ mobile = false }: { mobile?: boolean }) {
  const { t } = useI18n()
  const { density, setDensity, brand, setBrand, moreContrast, setContrast } = useTheme()
  const contrastId = useId()
  const button = `pance-focus h-10 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-ink-soft transition-colors hover:border-line-strong hover:text-ink aria-expanded:border-primary-fg aria-expanded:bg-primary-soft aria-expanded:text-primary-fg`
  return (
    <div
      className={`shrink-0 [--pance-popover-padding:1rem] [&_[role=dialog]>p]:mb-3 [&_[role=dialog]>p]:font-display [&_[role=dialog]>p]:text-base [&_[role=dialog]>p]:font-bold ${mobile ? '[--pance-popover-width:350px]' : '[--pance-popover-width:20rem] xl:[&_[role=tooltip]]:hidden'}`}
    >
      <Popover
        align="end"
        title={t('modes.view')}
        trigger={
          <Tooltip label={t('modes.view')} placement="bottom">
            <button type="button" aria-label={t('modes.view')} className={`${button} inline-flex ${mobile ? 'w-10' : 'w-10 gap-2 text-sm font-medium xl:w-auto xl:px-3'}`}>
              <SlidersHorizontal size={18} aria-hidden="true" />
              {!mobile && <span className="hidden xl:inline">{t('modes.view')}</span>}
              {!mobile && <CaretDown size={14} aria-hidden="true" className="hidden xl:block" />}
            </button>
          </Tooltip>
        }
      >
        <div data-pance-view-menu="" className="-mx-1 max-h-[calc(100dvh-9rem)] space-y-3.5 overflow-y-auto px-1 pb-1">
          {mobile && (
            <>
              <Group label={t('ui.theme')}><ThemeToggle /></Group>
              <Row label={t('shell.language')}><LanguageSwitch variant="header" /></Row>
              <hr className="border-line-soft" />
            </>
          )}
          <Group label={t('modes.density')}>
            <SegmentedControl<Density>
              size="sm"
              label={t('modes.density')}
              value={density}
              onChange={setDensity}
              options={DENSITIES.map((d) => ({ value: d, label: t(`modes.density.${d}` as Key) }))}
            />
          </Group>
          <Group label={t('modes.brand')}>
            <SegmentedControl<BrandTheme>
              size="sm"
              label={t('modes.brand')}
              value={brand}
              onChange={setBrand}
              options={BRANDS.map((b) => ({ value: b.value, label: t(b.key), Icon: b.Icon }))}
            />
          </Group>
          <hr className="border-line-soft" />
          <div>
            <Row label={t('ui.contrastMore')} id={contrastId}>
              <Toggle on={moreContrast} onChange={(on) => setContrast(on ? 'more' : 'normal')} labelledBy={contrastId} />
            </Row>
            <Row label={t('shell.direction')}><DirectionControl /></Row>
          </div>
        </div>
      </Popover>
    </div>
  )
}
