// TreeView logic (framework-free, so it runs without a browser).
// Which nodes show, their level and position, and what each key does are pure functions in
// src/components/tree-view-logic.ts. The keyboard and ARIA behaviour of the component itself is in tests/keyboard.mjs.
const failures = []
const check = (ok, msg) => { if (!ok) failures.push(msg) }
const eq = (got, want, msg) => check(JSON.stringify(got) === JSON.stringify(want), `${msg}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`)

let m = null
try { m = await import('../src/components/tree-view-logic.ts') } catch (e) { check(false, `src/components/tree-view-logic.ts cannot be imported: ${e.message.split('\n')[0]}`) }

if (m) {
  const { visibleNodes, isBranch, treeKey, typeahead, siblingBranches } = m

  const items = [
    { id: 'src', label: 'src', children: [
      { id: 'components', label: 'components', children: [
        { id: 'button', label: 'button.tsx' },
        { id: 'palette', label: 'command-palette.tsx' },
      ] },
      { id: 'site', label: 'site', children: [{ id: 'app', label: 'App.tsx' }] },
    ] },
    { id: 'tokens', label: 'tokens', hasChildren: true },
    { id: 'docs', label: 'docs', children: [{ id: 'readme', label: 'README.md' }] },
    { id: 'legacy', label: 'legacy', disabled: true },
  ]
  const ids = (v) => v.map((n) => n.node.id)

  // isBranch: children or the promise of children
  eq(isBranch(items[0]), true, 'a node with children is a branch')
  eq(isBranch(items[1]), true, 'hasChildren makes a branch before its children load')
  eq(isBranch(items[3]), false, 'a node without children is a leaf')
  eq(isBranch({ id: 'x', label: 'x', children: [] }), false, 'an empty children array is a leaf')

  // visibleNodes: only the children of open branches show, in order
  eq(ids(visibleNodes(items, new Set())), ['src', 'tokens', 'docs', 'legacy'], 'closed tree shows the roots')
  eq(ids(visibleNodes(items, new Set(['src']))), ['src', 'components', 'site', 'tokens', 'docs', 'legacy'], 'an open root shows its children')
  eq(ids(visibleNodes(items, new Set(['components']))), ['src', 'tokens', 'docs', 'legacy'], 'an open branch inside a closed one stays hidden')
  const open = visibleNodes(items, new Set(['src', 'components']))
  eq(ids(open), ['src', 'components', 'button', 'palette', 'site', 'tokens', 'docs', 'legacy'], 'nested open branches show in order')

  // level, set size and position, for aria-level, aria-setsize and aria-posinset
  const at = (id) => open.find((n) => n.node.id === id)
  eq([at('src').level, at('components').level, at('button').level], [1, 2, 3], 'levels count from 1')
  eq([at('src').posInSet, at('src').setSize], [1, 4], 'a root knows its place among the roots')
  eq([at('palette').posInSet, at('palette').setSize], [2, 2], 'a child knows its place among its siblings')
  eq([at('button').parentId, at('src').parentId], ['components', null], 'each node knows its parent')
  eq([at('src').expanded, at('site').expanded, at('button').expanded], [true, false, null], 'expanded is true or false for branches and null for leaves')

  // children loaded later come from the loaded map
  const loaded = new Map([['tokens', [{ id: 'color', label: 'color.json' }]]])
  eq(ids(visibleNodes(items, new Set(['tokens']), loaded)), ['src', 'tokens', 'color', 'docs', 'legacy'], 'loaded children show under their branch')

  // treeKey: the APG tree pattern
  const k = (key, id, opts = {}) => treeKey(key, open.findIndex((n) => n.node.id === id), open, opts.rtl ?? false)
  eq(k('ArrowRight', 'site'), { expand: 'site' }, '→ on a closed branch opens it and keeps focus')
  eq(k('ArrowRight', 'components'), { focus: 2 }, '→ on an open branch moves to its first child')
  eq(k('ArrowRight', 'button'), null, '→ on a leaf does nothing')
  eq(k('ArrowLeft', 'components'), { collapse: 'components' }, '← on an open branch closes it')
  eq(k('ArrowLeft', 'button'), { focus: 1 }, '← on a leaf moves to its parent')
  eq(k('ArrowLeft', 'site'), { focus: 0 }, '← on a closed branch moves to its parent')
  eq(k('ArrowLeft', 'tokens'), null, '← on a closed root does nothing')
  eq(k('ArrowDown', 'palette'), { focus: 4 }, '↓ moves to the next visible node')
  eq(k('ArrowUp', 'components'), { focus: 0 }, '↑ moves to the previous visible node')
  eq(k('ArrowDown', 'legacy'), null, '↓ on the last node does not wrap')
  eq(k('ArrowUp', 'src'), null, '↑ on the first node does not wrap')
  eq(k('Home', 'palette'), { focus: 0 }, 'Home goes to the first node')
  eq(k('End', 'src'), { focus: 7 }, 'End goes to the last visible node')
  eq(k('ArrowLeft', 'site', { rtl: true }), { expand: 'site' }, 'in right-to-left, ← opens a closed branch')
  eq(k('ArrowRight', 'button', { rtl: true }), { focus: 1 }, 'in right-to-left, → moves to the parent')
  eq(k('a', 'src'), null, 'other keys are not navigation')

  // typeahead: the next node whose label starts with the typed text, from the one after focus, wrapping
  const from = (id) => open.findIndex((n) => n.node.id === id)
  eq(typeahead(open, from('src'), 'd'), from('docs'), 'a letter jumps to the next node that starts with it')
  eq(typeahead(open, from('docs'), 'd'), from('docs'), 'with no other match it stays on the only one')
  eq(typeahead(open, from('legacy'), 's'), from('src'), 'it wraps to the top')
  eq(typeahead(open, from('src'), 'COM'), from('components'), 'it ignores case and matches more than one letter')
  eq(typeahead(open, from('src'), 'z'), -1, 'no match returns -1')

  // siblingBranches: * opens every closed branch at the same level
  eq(siblingBranches(open, from('src')), ['tokens', 'docs'], '* on a root lists the closed root branches')
  eq(siblingBranches(open, from('components')), ['site'], '* on a child lists its closed sibling branches')
}

if (failures.length) {
  for (const f of failures) console.log(`✗ ${f}`)
  console.log(`\n${failures.length} tree view check(s) failed`)
  process.exit(1)
}
console.log('✓ TreeView logic: visible nodes, levels, keys, typeahead and *')
