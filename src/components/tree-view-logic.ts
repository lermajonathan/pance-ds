/* Pance · TreeView logic (framework-free, tested in tests/tree-view.mjs).
   - visibleNodes: the nodes a person can see (roots plus the children of open branches), in order,
     with the level, position and parent the WAI-ARIA tree pattern asks for
   - treeKey: what an arrow, Home or End does on the focused node (APG tree view, single select)
   - typeahead / siblingBranches: typing a letter, and the * key */

export type TreeNodeLike = { id: string; label: string; disabled?: boolean; children?: TreeNodeLike[]; hasChildren?: boolean }

export type VisibleNode<T extends TreeNodeLike> = {
  node: T
  level: number
  setSize: number
  posInSet: number
  parentId: string | null
  /** true or false for a branch, null for a leaf. */
  expanded: boolean | null
}

export function isBranch(node: TreeNodeLike): boolean {
  return (node.children?.length ?? 0) > 0 || !!node.hasChildren
}

/** Children of a node: its own, or the ones loaded on demand. */
export function childrenOf<T extends TreeNodeLike>(node: T, loaded?: Map<string, T[]>): T[] {
  return (node.children as T[] | undefined)?.length ? (node.children as T[]) : (loaded?.get(node.id) ?? [])
}

export function visibleNodes<T extends TreeNodeLike>(items: T[], expanded: Set<string>, loaded?: Map<string, T[]>): VisibleNode<T>[] {
  const out: VisibleNode<T>[] = []
  const walk = (nodes: T[], level: number, parentId: string | null) => {
    nodes.forEach((node, i) => {
      const branch = isBranch(node)
      const open = branch && expanded.has(node.id)
      out.push({ node, level, setSize: nodes.length, posInSet: i + 1, parentId, expanded: branch ? open : null })
      if (open) walk(childrenOf(node, loaded), level + 1, node.id)
    })
  }
  walk(items, 1, null)
  return out
}

export type TreeKeyResult = { focus: number } | { expand: string } | { collapse: string } | null

export function treeKey<T extends TreeNodeLike>(rawKey: string, index: number, visible: VisibleNode<T>[], rtl: boolean): TreeKeyResult {
  const current = visible[index]
  if (!current) return null
  // In right-to-left the horizontal arrows swap, so they follow what the person sees.
  const key = rtl && rawKey === 'ArrowLeft' ? 'ArrowRight' : rtl && rawKey === 'ArrowRight' ? 'ArrowLeft' : rawKey
  switch (key) {
    case 'ArrowDown': return index < visible.length - 1 ? { focus: index + 1 } : null
    case 'ArrowUp': return index > 0 ? { focus: index - 1 } : null
    case 'Home': return { focus: 0 }
    case 'End': return { focus: visible.length - 1 }
    case 'ArrowRight':
      if (current.expanded === false) return { expand: current.node.id }
      if (current.expanded === true && visible[index + 1]?.parentId === current.node.id) return { focus: index + 1 }
      return null
    case 'ArrowLeft':
      if (current.expanded === true) return { collapse: current.node.id }
      if (current.parentId !== null) return { focus: visible.findIndex((n) => n.node.id === current.parentId) }
      return null
    default: return null
  }
}

/** Index of the next node, after `from` and wrapping, whose label starts with `text`; -1 when none does. */
export function typeahead<T extends TreeNodeLike>(visible: VisibleNode<T>[], from: number, text: string): number {
  const q = text.toLowerCase()
  for (let step = 1; step <= visible.length; step++) {
    const i = (from + step) % visible.length
    if (visible[i].node.label.toLowerCase().startsWith(q)) return i
  }
  return -1
}

/** Ids of the closed branches at the same level as the node at `index`, its own included (the * key). */
export function siblingBranches<T extends TreeNodeLike>(visible: VisibleNode<T>[], index: number): string[] {
  const current = visible[index]
  if (!current) return []
  return visible.filter((n) => n.parentId === current.parentId && n.expanded === false).map((n) => n.node.id)
}
