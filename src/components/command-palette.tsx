/* Pance · CommandPalette (DDR-DS-034)
   A modal dialog to search and act: a WAI-ARIA combobox that controls a listbox of titled groups.
   - Data in, like Combobox and DropdownMenu: `groups` of `items`, each with an optional icon,
     description, shortcut and hidden keywords.
   - Filters as you type, without minding case or accents; labels that start with the query come first.
   - ↑ ↓ Home End move the active option while focus stays in the field; Enter runs it; Escape closes
     and focus returns to where it was. The result count is announced in a polite status.
   - Opens and closes with ⌘K on Apple platforms and Ctrl+K elsewhere, unless `shortcut={false}`. */
import { createElement, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLabels } from './labels'
import { IconSearch, type IconType } from '../icons'
import { listKeyNav, pointerMoved, useDialogFocus } from './a11y'
import { ariaKeyShortcut, filterCommandGroups, flattenCommandItems, isMacPlatform, matchesShortcut, shortcutKeys, spokenShortcut } from './command-palette-logic'

export type CommandItem = {
  id: string
  label: string
  /** Short context shown after the label, e.g. "Component" or the page a section is on. */
  description?: string
  Icon?: IconType
  /** Keys to draw, e.g. ['⌘', '⇧', 'D']. Screen readers hear them by name. */
  shortcut?: string[]
  /** Extra words that find the item but are not shown, e.g. ['cta'] for Button. */
  keywords?: string[]
  disabled?: boolean
  onSelect: () => void
}

export type CommandGroup = { label: string; items: CommandItem[] }

const platformIsMac = () => typeof navigator !== 'undefined' && isMacPlatform(navigator.platform || navigator.userAgent)

/** The keys, aria-keyshortcuts value and spoken name of a palette shortcut on this platform,
 *  for the button that opens the palette: `<button aria-keyshortcuts={s.aria}>Search <kbd>…</kbd></button>`. */
export function useCommandShortcut(shortcut = 'mod+k') {
  const tt = useLabels()
  const [mac, setMac] = useState(false)
  useEffect(() => setMac(platformIsMac()), [])
  const keys = shortcutKeys(shortcut, mac)
  return { keys, aria: ariaKeyShortcut(shortcut, mac), spoken: spokenShortcut(keys, tt.keyNames) }
}

function Keys({ keys }: { keys: string[] }) {
  return (
    <span aria-hidden="true" className="flex shrink-0 gap-1">
      {keys.map((k, i) => (
        <kbd key={i} className="inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-line bg-ground px-1 font-mono text-10 font-medium text-ink-muted">{k}</kbd>
      ))}
    </span>
  )
}

export function CommandPalette({
  open,
  onOpenChange,
  groups,
  label,
  placeholder,
  loading = false,
  filter = true,
  onQueryChange,
  shortcut = 'mod+k',
  emptyText,
}: {
  open: boolean
  /** Called with `true` when the shortcut opens it and `false` on Escape, a click outside or after an item runs. */
  onOpenChange: (open: boolean) => void
  groups: CommandGroup[]
  /** Accessible name of the dialog and its search field. */
  label?: string
  placeholder?: string
  /** Shows placeholder rows while the app fetches results. */
  loading?: boolean
  /** Set to false when the app filters on its own, for example on a server. */
  filter?: boolean
  onQueryChange?: (query: string) => void
  /** Global shortcut, e.g. 'mod+k' (⌘K / Ctrl+K) or 'mod+shift+p'. One palette per page should own it; `false` turns it off. */
  shortcut?: string | false
  /** Text when nothing matches; receives the query. Defaults to the built-in noResults label. */
  emptyText?: (query: string) => ReactNode
}) {
  const tt = useLabels()
  label ??= tt.commandPalette
  placeholder ??= tt.search
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const panel = useRef<HTMLDivElement>(null)
  const baseId = useId()
  const listId = `${baseId}-list`
  const optionId = (i: number) => `${baseId}-option-${i}`

  const state = useRef({ open, onOpenChange })
  state.current = { open, onOpenChange }
  useEffect(() => {
    if (!shortcut) return
    const mac = platformIsMac()
    const onKey = (e: KeyboardEvent) => {
      if (!matchesShortcut(e, shortcut, mac)) return
      e.preventDefault()
      state.current.onOpenChange(!state.current.open)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shortcut])

  // Clear the query when it closes, so the next open starts from the full list on its first render.
  useEffect(() => {
    if (!open) { setQuery(''); setActive(0) }
  }, [open])

  useDialogFocus(panel, open, () => onOpenChange(false))

  const shown = useMemo(() => (filter ? filterCommandGroups(groups, query) : groups), [groups, query, filter])
  const items = flattenCommandItems(shown)
  const isDisabled = (i: number) => !!items[i]?.disabled
  const firstEnabled = items.findIndex((it) => !it.disabled)
  const current = items[active] && !items[active].disabled ? active : firstEnabled

  useEffect(() => {
    if (open && current >= 0) document.getElementById(optionId(current))?.scrollIntoView?.({ block: 'nearest' })
    // optionId only depends on baseId, which never changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, current])

  if (!open) return null

  const run = (item: CommandItem | undefined) => {
    if (!item || item.disabled) return
    onOpenChange(false)
    item.onSelect()
  }
  const type = (q: string) => { setQuery(q); setActive(0); onQueryChange?.(q) }
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') { e.preventDefault(); run(items[current]); return }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key) || current < 0) return
    const next = listKeyNav(e.key, current, items.length, isDisabled)
    if (next !== null) { e.preventDefault(); setActive(next) }
  }

  const status = loading ? tt.loading : items.length === 0 && query.trim() ? tt.noResults(query) : tt.commandResults(items.length)
  let index = -1

  return (
    <div className="fixed inset-0 z-50 flex h-[100dvh] items-start justify-center overflow-y-auto p-4 sm:pt-24">
      <div className="fixed inset-0 h-[100dvh] bg-scrim backdrop-blur-sm" onClick={() => onOpenChange(false)} aria-hidden="true" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        data-pance-edge=""
        data-pance-command=""
        tabIndex={-1}
        className="relative w-full max-w-(--pance-modal-width-xl) overflow-hidden rounded-2xl border border-line bg-surface shadow-modal outline-none"
      >
        <div className="flex h-14 items-center gap-3 border-b border-line px-4 focus-within:border-line-focus">
          <IconSearch className="h-5 w-5 shrink-0 text-ink-muted" aria-hidden="true" />
          <input
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={current >= 0 ? optionId(current) : undefined}
            aria-label={label}
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => type(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={placeholder}
            className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-subtle"
          />
          <Keys keys={['Esc']} />
        </div>

        <div id={listId} role="listbox" aria-label={label} aria-busy={loading || undefined} className={`max-h-96 scroll-py-1.5 overflow-y-auto ${items.length ? 'p-1.5' : ''}`}>
          {shown.map((g, gi) => {
            const headingId = `${baseId}-group-${gi}`
            return (
              <div key={gi} role="group" aria-labelledby={headingId}>
                <div id={headingId} role="presentation" className="px-2.5 pb-1 pt-2 font-mono text-10 font-semibold uppercase tracking-wider text-ink-muted">{g.label}</div>
                {g.items.map((item) => {
                  const i = ++index
                  const on = i === current
                  return (
                    <div
                      key={item.id}
                      id={optionId(i)}
                      role="option"
                      aria-selected={on}
                      aria-disabled={item.disabled || undefined}
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseMove={(e) => pointerMoved(e) && !item.disabled && i !== current && setActive(i)}
                      onClick={() => run(item)}
                      className={`flex min-h-11 items-center gap-2.5 rounded-lg px-2.5 text-sm ${item.disabled ? 'cursor-not-allowed opacity-(--pance-opacity-disabled)' : 'cursor-pointer'} ${on ? 'bg-ground text-ink ring-2 ring-inset ring-line-focus' : 'text-ink-soft'}`}
                    >
                      {item.Icon && createElement(item.Icon, { className: 'h-4 w-4 shrink-0 text-ink-muted', 'aria-hidden': true })}
                      <span className="flex min-w-0 flex-1 items-baseline gap-2">
                        <span className={`truncate ${on ? 'font-semibold' : 'font-medium'}`}>{item.label}</span>
                        {item.description && <span className="truncate text-xs text-ink-muted">{item.description}</span>}
                      </span>
                      {item.shortcut && (
                        <>
                          <Keys keys={item.shortcut} />
                          <span className="sr-only">{`, ${spokenShortcut(item.shortcut, tt.keyNames)}`}</span>
                        </>
                      )}
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>
        {loading && items.length === 0 && (
          <div aria-hidden="true" className="p-1.5">
            {[0, 1, 2].map((r) => (
              <div key={r} className="flex min-h-11 items-center gap-2.5 px-2.5">
                <span className="h-4 w-4 rounded-md bg-ground" />
                <span className={`h-2.5 rounded-full bg-ground ${r === 1 ? 'w-1/3' : 'w-1/2'}`} />
              </div>
            ))}
          </div>
        )}
        {!loading && items.length === 0 && query.trim() && (
          <p className="px-4 py-6 text-center text-sm text-ink-muted">{emptyText ? emptyText(query) : tt.noResults(query)}</p>
        )}

        <div role="status" className="sr-only">{status}</div>

        <div aria-hidden="true" className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line px-4 py-2.5 text-xs text-ink-muted">
          <span className="flex items-center gap-1.5"><Keys keys={['↑', '↓']} />{tt.commandHintMove}</span>
          <span className="flex items-center gap-1.5"><Keys keys={['↵']} />{tt.commandHintSelect}</span>
          <span className="flex items-center gap-1.5"><Keys keys={['Esc']} />{tt.commandHintClose}</span>
        </div>
      </div>
    </div>
  )
}
