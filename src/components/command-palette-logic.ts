/* Pance · CommandPalette logic (framework-free, tested in tests/command-palette.mjs).
   - normalizeText: lower case without accents, so "boton" finds "Botón"
   - filterCommandGroups: keeps the items whose label, description or keywords contain every word
     of the query, puts labels that start with the query first and drops empty groups
   - matchesShortcut / shortcutKeys / spokenShortcut: "mod" is ⌘ on Apple platforms and Ctrl elsewhere */

export type CommandMatchable = { label: string; description?: string; keywords?: string[] }
export type CommandGroupLike<T extends CommandMatchable> = { label: string; items: T[] }

export function normalizeText(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
}

const words = (query: string) => normalizeText(query).split(/\s+/).filter(Boolean)

/** 0 = the label starts with the query, 1 = a word in the label starts with it, 2 = it matches somewhere else. */
function rank(item: CommandMatchable, query: string): number {
  const label = normalizeText(item.label)
  const q = normalizeText(query)
  if (label.startsWith(q)) return 0
  if (label.split(/\s+/).some((w) => w.startsWith(q))) return 1
  return 2
}

function matches(item: CommandMatchable, terms: string[]): boolean {
  const haystack = normalizeText([item.label, item.description ?? '', ...(item.keywords ?? [])].join(' '))
  return terms.every((t) => haystack.includes(t))
}

export function filterCommandGroups<T extends CommandMatchable>(groups: CommandGroupLike<T>[], query: string): CommandGroupLike<T>[] {
  const terms = words(query)
  if (!terms.length) return groups
  return groups
    .map((g) => ({
      ...g,
      items: g.items
        .map((item, order) => ({ item, order }))
        .filter(({ item }) => matches(item, terms))
        .sort((a, b) => rank(a.item, query) - rank(b.item, query) || a.order - b.order)
        .map(({ item }) => item),
    }))
    .filter((g) => g.items.length > 0)
}

/** The items in the order the arrow keys visit them. */
export function flattenCommandItems<T extends CommandMatchable>(groups: CommandGroupLike<T>[]): T[] {
  return groups.flatMap((g) => g.items)
}

export function isMacPlatform(platform: string): boolean {
  return /mac|iphone|ipad|ipod/i.test(platform)
}

type KeyEventLike = { key: string; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean }

const parse = (shortcut: string) => {
  const parts = shortcut.toLowerCase().split('+')
  const key = parts.pop() ?? ''
  return { key, mod: parts.includes('mod'), shift: parts.includes('shift'), alt: parts.includes('alt') }
}

/** True when the key event is the shortcut, e.g. "mod+k" or "mod+shift+p". Extra modifiers do not match. */
export function matchesShortcut(e: KeyEventLike, shortcut: string, mac: boolean): boolean {
  const s = parse(shortcut)
  const mod = mac ? e.metaKey : e.ctrlKey
  const otherMod = mac ? e.ctrlKey : e.metaKey
  return e.key.toLowerCase() === s.key && mod === s.mod && !otherMod && e.shiftKey === s.shift && e.altKey === s.alt
}

/** The keys to draw for a shortcut on this platform: ["⌘", "K"] on a Mac, ["Ctrl", "K"] elsewhere. */
export function shortcutKeys(shortcut: string, mac: boolean): string[] {
  const s = parse(shortcut)
  const keys: string[] = []
  if (s.mod) keys.push(mac ? '⌘' : 'Ctrl')
  if (s.alt) keys.push(mac ? '⌥' : 'Alt')
  if (s.shift) keys.push(mac ? '⇧' : 'Shift')
  keys.push(s.key.length === 1 ? s.key.toUpperCase() : s.key)
  return keys
}

/** The shortcut as aria-keyshortcuts wants it: "Meta+K" on a Mac, "Control+K" elsewhere. */
export function ariaKeyShortcut(shortcut: string, mac: boolean): string {
  const s = parse(shortcut)
  const parts: string[] = []
  if (s.mod) parts.push(mac ? 'Meta' : 'Control')
  if (s.alt) parts.push('Alt')
  if (s.shift) parts.push('Shift')
  parts.push(s.key.length === 1 ? s.key.toUpperCase() : s.key)
  return parts.join('+')
}

/** What a screen reader says for drawn keys: ["⌘", "⇧", "D"] → "Command Shift D". */
export function spokenShortcut(keys: string[], names: Record<string, string>): string {
  return keys.map((k) => names[k] ?? k).join(' ')
}
