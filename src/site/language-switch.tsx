import { SegmentedControl } from '../components'
import { IconGlobe } from '../icons'
import { LANGS, useI18n } from '../i18n'

export function LanguageSwitch({ variant }: { variant: 'header' | 'icon' }) {
  const { lang, setLang, t } = useI18n()
  const other = LANGS.find((l) => l.code !== lang)!
  const current = LANGS.find((l) => l.code === lang)!

  if (variant === 'header') {
    return (
      <div className="shrink-0">
        <SegmentedControl size="sm" label={t('shell.language')} value={lang} onChange={setLang} options={LANGS.map((l) => ({ value: l.code, label: l.short }))} />
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={() => setLang(other.code)}
      aria-label={`${current.short} · ${t('shell.switchTo', { name: other.name })}`}
      className="pance-focus inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-line bg-surface px-3 text-ink-soft"
    >
      <IconGlobe size={18} aria-hidden />
      <span className="font-mono text-xs font-semibold">{current.short}</span>
    </button>
  )
}
