/* Pance · TreeView (DDR-DS-035)
   A WAI-ARIA tree for folders, files and other deep hierarchies, with single selection.
   - Data in, like the rest of Pance: `items` with `children`. `hasChildren` marks a branch whose
     children `loadChildren` brings when it opens, with a busy state and a Retry when it fails.
   - One Tab stop (roving tabindex). → opens a branch or enters it, ← closes it or goes up,
     ↑ ↓ Home End move, Enter or Space choose, typing jumps by label, * opens the sibling branches.
     In right-to-left → and ← swap.
   - Every node has aria-level, aria-setsize and aria-posinset, so the tree reads right even when
     children load later. Focus and the chosen node look different in every mode. */
import { createElement, useEffect, useId, useMemo, useRef, useState } from 'react'
import { useLabels } from './labels'
import { IconAlert, IconChevron, IconChevronDown, type IconType } from '../icons'
import { isRtl } from './a11y'
import { isBranch, siblingBranches, treeKey, typeahead, visibleNodes, type VisibleNode } from './tree-view-logic'

export type TreeItem = {
  id: string
  label: string
  /** Short text at the end of the row, e.g. a size or a count. */
  meta?: string
  Icon?: IconType
  disabled?: boolean
  children?: TreeItem[]
  /** A branch whose children arrive later through `loadChildren`. */
  hasChildren?: boolean
}

type LoadState = 'loading' | 'failed'

export function TreeView({
  items,
  label,
  selected,
  defaultSelected = null,
  onSelect,
  expanded,
  defaultExpanded = [],
  onExpandedChange,
  loadChildren,
}: {
  items: TreeItem[]
  /** Accessible name of the tree. */
  label: string
  /** The chosen node's id (controlled). */
  selected?: string | null
  defaultSelected?: string | null
  onSelect?: (id: string, item: TreeItem) => void
  /** Ids of the open branches (controlled). */
  expanded?: string[]
  defaultExpanded?: string[]
  onExpandedChange?: (ids: string[]) => void
  /** Brings the children of a branch marked `hasChildren` when it first opens. A rejected promise shows Retry. */
  loadChildren?: (item: TreeItem) => Promise<TreeItem[]>
}) {
  const tt = useLabels()
  const baseId = useId()
  const [ownSelected, setOwnSelected] = useState<string | null>(defaultSelected)
  const [ownExpanded, setOwnExpanded] = useState<string[]>(defaultExpanded)
  const [loaded, setLoaded] = useState<Map<string, TreeItem[]>>(new Map())
  const [loadState, setLoadState] = useState<Map<string, LoadState>>(new Map())
  const [focusedId, setFocusedId] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const moveFocus = useRef(false)
  const typed = useRef({ text: '', at: 0 })
  const rows = useRef(new Map<string, HTMLLIElement>())
  const treeRef = useRef<HTMLUListElement>(null)

  const chosen = selected !== undefined ? selected : ownSelected
  const open = useMemo(() => new Set(expanded ?? ownExpanded), [expanded, ownExpanded])
  const visible = useMemo(() => visibleNodes(items, open, loaded), [items, open, loaded])
  const tabStop = visible.find((n) => n.node.id === focusedId) ?? visible.find((n) => n.node.id === chosen) ?? visible[0]

  useEffect(() => {
    if (!moveFocus.current || !focusedId) return
    moveFocus.current = false
    rows.current.get(focusedId)?.focus()
  }, [focusedId])

  const focusNode = (id: string) => { moveFocus.current = true; setFocusedId(id) }

  const setOpen = (next: Set<string>) => {
    const ids = [...next]
    if (expanded === undefined) setOwnExpanded(ids)
    onExpandedChange?.(ids)
  }

  const load = (item: TreeItem) => {
    if (!loadChildren) return
    setLoadState((m) => new Map(m).set(item.id, 'loading'))
    setAnnouncement(tt.loading)
    loadChildren(item).then(
      (children) => {
        setLoaded((m) => new Map(m).set(item.id, children))
        setLoadState((m) => { const n = new Map(m); n.delete(item.id); return n })
        setAnnouncement('')
      },
      () => {
        setLoadState((m) => new Map(m).set(item.id, 'failed'))
        setAnnouncement(`${item.label}: ${tt.treeLoadFailed}`)
      },
    )
  }

  const expand = (ids: string[]) => {
    const next = new Set(open)
    for (const id of ids) {
      next.add(id)
      const item = visible.find((n) => n.node.id === id)?.node
      if (item && !item.children?.length && item.hasChildren && !loaded.has(id) && loadState.get(id) !== 'loading') load(item)
    }
    setOpen(next)
  }
  const collapse = (id: string) => { const next = new Set(open); next.delete(id); setOpen(next) }
  const toggle = (n: VisibleNode<TreeItem>) => (n.expanded ? collapse(n.node.id) : expand([n.node.id]))

  const choose = (item: TreeItem) => {
    if (item.disabled) return
    if (selected === undefined) setOwnSelected(item.id)
    onSelect?.(item.id, item)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).getAttribute('role') !== 'treeitem' || e.altKey || e.ctrlKey || e.metaKey) return
    const index = visible.findIndex((n) => n.node.id === tabStop?.node.id)
    if (index < 0) return
    const current = visible[index]
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(current.node); return }
    if (e.key === '*') { e.preventDefault(); expand(siblingBranches(visible, index)); return }
    const result = treeKey(e.key, index, visible, isRtl(treeRef.current))
    if (result) {
      e.preventDefault()
      if ('focus' in result) focusNode(visible[result.focus].node.id)
      else if ('expand' in result) expand([result.expand])
      else collapse(result.collapse)
      return
    }
    if (e.key.length === 1 && /\S/.test(e.key)) {
      const now = Date.now()
      typed.current = { text: now - typed.current.at < 500 ? typed.current.text + e.key : e.key, at: now }
      const hit = typeahead(visible, typed.current.text.length > 1 ? index - 1 : index, typed.current.text)
      if (hit >= 0) { e.preventDefault(); focusNode(visible[hit].node.id) }
    }
  }

  const render = (nodes: VisibleNode<TreeItem>[], level: number) =>
    nodes.filter((n) => n.level === level).map((n) => {
      const item = n.node
      const on = item.id === chosen
      const state = loadState.get(item.id)
      const kids = n.expanded ? visible.slice(visible.indexOf(n) + 1).filter((c) => c.parentId === item.id) : []
      return (
        <li
          key={item.id}
          ref={(el) => { if (el) rows.current.set(item.id, el); else rows.current.delete(item.id) }}
          id={`${baseId}-${item.id}`}
          role="treeitem"
          data-tree-id={item.id}
          data-tree-branch={isBranch(item) ? '' : undefined}
          aria-level={n.level}
          aria-setsize={n.setSize}
          aria-posinset={n.posInSet}
          aria-expanded={n.expanded === null ? undefined : n.expanded}
          aria-selected={on}
          aria-disabled={item.disabled || undefined}
          aria-busy={state === 'loading' || undefined}
          tabIndex={item.id === tabStop?.node.id ? 0 : -1}
          onFocus={(e) => { if (e.target === e.currentTarget) setFocusedId(item.id) }}
          className="outline-none"
        >
          <div
            data-tree-row=""
            onClick={() => { choose(item); if (n.expanded !== null) toggle(n) }}
            style={{ paddingInlineStart: `calc(${n.level - 1} * var(--pance-space-2-5) + var(--pance-space-1))` }}
            className={`flex h-8 cursor-pointer items-center gap-1.5 rounded-lg pe-2.5 text-sm ${item.disabled ? 'cursor-not-allowed text-ink-disabled' : on ? 'bg-primary-soft font-semibold text-primary-fg' : 'text-ink-soft hover:bg-ground'}`}
          >
            {n.expanded === null
              ? <span className="w-3.5 shrink-0" aria-hidden="true" />
              : n.expanded
                ? <IconChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                : <IconChevron className="h-3.5 w-3.5 shrink-0 [scale:var(--pance-dir)_1]" aria-hidden="true" />}
            {item.Icon && createElement(item.Icon, { className: 'h-4 w-4 shrink-0', 'aria-hidden': true })}
            <span data-tree-label="" className="min-w-0 flex-1 truncate">{item.label}</span>
            {item.meta && <span className={`shrink-0 font-mono text-11 ${on ? 'text-primary-fg' : 'text-ink-muted'}`}>{item.meta}</span>}
          </div>
          {n.expanded && state === 'loading' && (
            <div aria-hidden="true" className="flex h-8 items-center gap-2 text-sm text-ink-muted" style={{ paddingInlineStart: `calc(${n.level} * var(--pance-space-2-5) + var(--pance-space-1))` }}>
              <span className="h-3.5 w-3.5 rounded-full border-2 border-line border-t-primary-solid motion-safe:animate-spin" />
              {tt.loading}
            </div>
          )}
          {n.expanded && state === 'failed' && (
            <div className="flex min-h-8 items-center gap-2 py-1 pe-2.5 text-sm text-danger-fg" style={{ paddingInlineStart: `calc(${n.level} * var(--pance-space-2-5) + var(--pance-space-1))` }}>
              <IconAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="flex-1">{tt.treeLoadFailed}</span>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); load(item) }}
                className="pance-focus h-7 rounded-lg border border-primary-border-strong px-2.5 text-xs font-semibold text-primary-fg hover:bg-primary-soft"
              >
                {tt.retry}
              </button>
            </div>
          )}
          {kids.length > 0 && <ul role="group" className="flex flex-col gap-0.5 pt-0.5">{render(kids, level + 1)}</ul>}
        </li>
      )
    })

  return (
    <div className="rounded-xl">
      <ul ref={treeRef} role="tree" aria-label={label} onKeyDown={onKeyDown} className="flex flex-col gap-0.5 p-1">
        {render(visible, 1)}
      </ul>
      <div role="status" className="sr-only">{announcement}</div>
    </div>
  )
}
