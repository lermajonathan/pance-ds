// CommandPalette logic (framework-free, so it runs without a browser).
// Filtering, ranking and the keyboard shortcut are pure functions in src/components/command-palette-logic.ts.
// The keyboard and ARIA behaviour of the component itself is in tests/keyboard.mjs.
const failures = []
const check = (ok, msg) => { if (!ok) failures.push(msg) }
const eq = (got, want, msg) => check(JSON.stringify(got) === JSON.stringify(want), `${msg}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`)

let m = null
try { m = await import('../src/components/command-palette-logic.ts') } catch (e) { check(false, `src/components/command-palette-logic.ts cannot be imported: ${e.message.split('\n')[0]}`) }

if (m) {
  const { normalizeText, filterCommandGroups, flattenCommandItems, isMacPlatform, matchesShortcut, shortcutKeys, ariaKeyShortcut, spokenShortcut } = m

  // normalizeText: case and accents do not matter
  eq(normalizeText('Botón'), 'boton', 'accents and case are dropped')
  eq(normalizeText('  ÑANDÚ  '), 'nandu', 'ñ and ú fold to n and u, spaces are trimmed')

  const groups = [
    { label: 'Components', items: [
      { id: 'button', label: 'Botón', description: 'Component', keywords: ['cta'] },
      { id: 'button-group', label: 'Grupo de botones', description: 'Component' },
      { id: 'icon-button', label: 'Botón de icono', description: 'Component' },
    ] },
    { label: 'Actions', items: [
      { id: 'dark', label: 'Cambiar a modo oscuro', keywords: ['tema', 'noche'] },
      { id: 'contrast', label: 'Más contraste', disabled: true },
    ] },
  ]
  const ids = (gs) => gs.map((g) => [g.label, g.items.map((i) => i.id)])

  // filterCommandGroups: empty query keeps everything in order
  eq(ids(filterCommandGroups(groups, '')), ids(groups), 'an empty query shows every group and item')
  eq(ids(filterCommandGroups(groups, '   ')), ids(groups), 'a query of spaces counts as empty')

  // accent-insensitive, and labels that start with the query come first
  eq(ids(filterCommandGroups(groups, 'boton')), [['Components', ['button', 'icon-button', 'button-group']]], '"boton" finds "Botón", ranks labels that start with it first and drops empty groups')
  eq(ids(filterCommandGroups(groups, 'BOTÓN')), [['Components', ['button', 'icon-button', 'button-group']]], 'case and accents in the query do not matter')

  // keywords and descriptions are searched too, but not shown
  eq(ids(filterCommandGroups(groups, 'noche')), [['Actions', ['dark']]], 'keywords are searched')
  eq(ids(filterCommandGroups(groups, 'cta')), [['Components', ['button']]], 'a keyword finds an item whose label does not contain it')
  eq(ids(filterCommandGroups(groups, 'component')), [['Components', ['button', 'button-group', 'icon-button']]], 'descriptions are searched and keep their order when no label matches')

  // every word must match, in any order
  eq(ids(filterCommandGroups(groups, 'oscuro modo')), [['Actions', ['dark']]], 'every word of the query must match, in any order')
  eq(ids(filterCommandGroups(groups, 'modo zzz')), [], 'a word that matches nothing hides the item')

  // disabled items still show when they match, so people know the action exists
  eq(ids(filterCommandGroups(groups, 'contraste')), [['Actions', ['contrast']]], 'a disabled item still shows when it matches')

  // the input groups are not changed
  eq(groups[0].items.map((i) => i.id), ['button', 'button-group', 'icon-button'], 'filtering does not reorder the groups passed in')

  // flattenCommandItems: the order the arrow keys follow
  eq(flattenCommandItems(filterCommandGroups(groups, '')).map((i) => i.id), ['button', 'button-group', 'icon-button', 'dark', 'contrast'], 'items flatten in visual order across groups')

  // isMacPlatform
  eq(isMacPlatform('MacIntel'), true, 'MacIntel is a Mac')
  eq(isMacPlatform('iPhone'), true, 'iPhone uses ⌘')
  eq(isMacPlatform('iPad'), true, 'iPad uses ⌘')
  eq(isMacPlatform('Win32'), false, 'Windows is not a Mac')
  eq(isMacPlatform('Linux x86_64'), false, 'Linux is not a Mac')
  eq(isMacPlatform(''), false, 'an unknown platform is not a Mac')

  // matchesShortcut: "mod" is ⌘ on Mac and Ctrl elsewhere
  const key = (k, mods = {}) => ({ key: k, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, ...mods })
  eq(matchesShortcut(key('k', { metaKey: true }), 'mod+k', true), true, '⌘K opens on a Mac')
  eq(matchesShortcut(key('k', { ctrlKey: true }), 'mod+k', true), false, 'Ctrl+K does not open on a Mac')
  eq(matchesShortcut(key('k', { ctrlKey: true }), 'mod+k', false), true, 'Ctrl+K opens on Windows and Linux')
  eq(matchesShortcut(key('K', { ctrlKey: true }), 'mod+k', false), true, 'the letter matches in either case (Caps Lock)')
  eq(matchesShortcut(key('k'), 'mod+k', false), false, 'K alone does not open')
  eq(matchesShortcut(key('k', { ctrlKey: true, shiftKey: true }), 'mod+k', false), false, 'extra modifiers do not match')
  eq(matchesShortcut(key('p', { ctrlKey: true, shiftKey: true }), 'mod+shift+p', false), true, 'shift can be part of the shortcut')
  eq(matchesShortcut(key('/'), '/', false), true, 'a single key works as a shortcut')

  // shortcutKeys: what the hint shows on each platform
  eq(shortcutKeys('mod+k', true), ['⌘', 'K'], 'Mac shows ⌘ K')
  eq(shortcutKeys('mod+k', false), ['Ctrl', 'K'], 'Windows and Linux show Ctrl K')
  eq(shortcutKeys('mod+shift+p', true), ['⌘', '⇧', 'P'], 'shift shows as ⇧ on a Mac')
  eq(shortcutKeys('mod+shift+p', false), ['Ctrl', 'Shift', 'P'], 'shift is written out elsewhere')

  // ariaKeyShortcut: the names aria-keyshortcuts expects
  eq(ariaKeyShortcut('mod+k', true), 'Meta+K', 'Mac names ⌘ as Meta')
  eq(ariaKeyShortcut('mod+k', false), 'Control+K', 'Windows and Linux name Ctrl as Control')
  eq(ariaKeyShortcut('mod+shift+p', false), 'Control+Shift+P', 'shift is included')

  // spokenShortcut: screen readers hear names, not symbols
  const names = { '⌘': 'Command', '⇧': 'Shift', '⌥': 'Option', '⌃': 'Control', Ctrl: 'Control' }
  eq(spokenShortcut(['⌘', '⇧', 'D'], names), 'Command Shift D', 'symbols are spoken by name')
  eq(spokenShortcut(['Ctrl', 'K'], names), 'Control K', 'Ctrl is spoken as Control')
  eq(spokenShortcut(['G', 'H'], names), 'G H', 'plain keys stay as they are')
}

if (failures.length) {
  for (const f of failures) console.log(`✗ ${f}`)
  console.log(`\n${failures.length} command palette check(s) failed`)
  process.exit(1)
}
console.log('✓ CommandPalette logic: filtering, ranking and shortcuts')
