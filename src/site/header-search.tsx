import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { CommandPalette, Tooltip, useCommandShortcut, type CommandGroup } from '../components'
import { IconSearch, type IconType } from '../icons'
import { SECTIONS } from './search-index'
import { useI18n, type Key } from '../i18n'

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

function scrollToSection(title: string) {
  let tries = 0
  const go = () => {
    const h = Array.from(document.querySelectorAll('main h2')).find((el) => el.textContent === title)
    if (h) {
      window.scrollTo({ top: h.getBoundingClientRect().top + window.scrollY - 110, behavior: 'smooth' })
      return
    }
    if (++tries < 15) setTimeout(go, 60)
  }
  setTimeout(go, 120)
}

const OpenSearch = createContext<() => void>(() => {})

/* The docs site's search: one CommandPalette (DDR-DS-034) for the whole page, opened by any SearchButton,
   ⌘K / Ctrl+K or "/". Pages come first; sections join them once the person types, so the list stays short
   when it opens. */
export function SearchProvider({ pages, children }: { pages: { key: string; labelKey: Key; Icon?: IconType }[]; children: ReactNode }) {
  const { t, path } = useI18n()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (e.key === '/' && el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA' && !el.isContentEditable) {
        e.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const groups = useMemo<CommandGroup[]>(() => {
    const labels = new Map(pages.map((p) => [p.key, t(p.labelKey)]))
    const go = (page: string, section?: string) => () => {
      navigate(path(page))
      if (section) scrollToSection(section)
    }
    const pageGroup: CommandGroup = {
      label: t('shell.search.pages'),
      items: pages.map((p) => ({ id: `p-${p.key}`, label: labels.get(p.key)!, Icon: p.Icon, onSelect: go(p.key) })),
    }
    if (!query.trim()) return [pageGroup]
    const sectionGroup: CommandGroup = {
      label: t('shell.search.sections'),
      items: SECTIONS.filter((s) => labels.has(s.page)).map((s, i) => {
        const title = s.key ? t(s.key) : s.text
        return { id: `s-${i}`, label: title, description: labels.get(s.page), onSelect: go(s.page, title) }
      }),
    }
    return [pageGroup, sectionGroup]
  }, [pages, t, path, navigate, query])

  const show = useMemo(() => () => setOpen(true), [])

  return (
    <OpenSearch.Provider value={show}>
      {children}
      <CommandPalette
        open={open}
        onOpenChange={(next) => { setOpen(next); if (!next) setQuery('') }}
        label={t('shell.search.label')}
        placeholder={t('shell.search')}
        groups={groups}
        onQueryChange={setQuery}
        emptyText={(q) => t('shell.search.empty', { q: q.trim() })}
      />
    </OpenSearch.Provider>
  )
}

/** Opens the search. `field` draws it as a search box with its shortcut; `icon` is for a bar with little room. */
export function SearchButton({ variant, className = '' }: { variant: 'field' | 'icon'; className?: string }) {
  const { t } = useI18n()
  const open = useContext(OpenSearch)
  const shortcut = useCommandShortcut('mod+k')
  const aria = { type: 'button', 'aria-haspopup': 'dialog', 'aria-keyshortcuts': shortcut.aria, onClick: open } as const
  if (variant === 'icon') {
    return (
      <span className={`shrink-0 ${className}`}>
        <Tooltip label={t('shell.search.label')} placement="bottom">
          <button {...aria} aria-label={t('shell.search.label')} className="pance-focus grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface text-ink-soft transition-colors hover:border-line-strong hover:text-ink">
            <IconSearch size={18} aria-hidden="true" />
          </button>
        </Tooltip>
      </span>
    )
  }
  return (
    <button {...aria} className={`pance-focus h-10 shrink-0 items-center gap-2.5 rounded-xl border border-line-control bg-surface ps-3 pe-2 text-start text-sm text-ink-muted transition-colors hover:border-line-strong ${className}`}>
      <IconSearch size={16} aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate">{t('shell.search')}</span>
      <span aria-hidden="true" className="flex shrink-0 gap-1">
        {shortcut.keys.map((k) => (
          <kbd key={k} className="inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-line bg-ground px-1 font-mono text-10 font-medium">{k}</kbd>
        ))}
      </span>
    </button>
  )
}
