// ContextMenu logic (framework-free, so it runs without a browser).
// Which keys open the menu, where the browser keeps its own menu, and where the menu lands are pure functions in
// src/components/context-menu-logic.ts. The keyboard and ARIA behaviour of the component itself is in tests/keyboard.mjs.
const failures = []
const check = (ok, msg) => { if (!ok) failures.push(msg) }
const eq = (got, want, msg) => check(JSON.stringify(got) === JSON.stringify(want), `${msg}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`)

let m = null
try { m = await import('../src/components/context-menu-logic.ts') } catch (e) { check(false, `src/components/context-menu-logic.ts cannot be imported: ${e.message.split('\n')[0]}`) }

if (m) {
  const { isContextMenuKey, wantsNativeMenu, placeMenu } = m

  // isContextMenuKey: Shift+F10 and the Menu key, nothing else
  eq(isContextMenuKey({ key: 'F10', shiftKey: true }), true, 'Shift+F10 opens the menu')
  eq(isContextMenuKey({ key: 'ContextMenu', shiftKey: false }), true, 'the Menu key opens the menu')
  eq(isContextMenuKey({ key: 'F10', shiftKey: false }), false, 'F10 alone is the browser menu bar, not ours')
  eq(isContextMenuKey({ key: 'Enter', shiftKey: true }), false, 'Shift+Enter does not open the menu')

  // wantsNativeMenu: text fields keep copy and paste
  eq(wantsNativeMenu({ tagName: 'INPUT', type: 'text' }), true, 'a text input keeps the browser menu')
  eq(wantsNativeMenu({ tagName: 'INPUT', type: 'search' }), true, 'a search input keeps the browser menu')
  eq(wantsNativeMenu({ tagName: 'INPUT', type: 'email' }), true, 'an email input keeps the browser menu')
  eq(wantsNativeMenu({ tagName: 'INPUT', type: '' }), true, 'an input with no type is a text input')
  eq(wantsNativeMenu({ tagName: 'TEXTAREA' }), true, 'a textarea keeps the browser menu')
  eq(wantsNativeMenu({ tagName: 'DIV', isContentEditable: true }), true, 'editable content keeps the browser menu')
  eq(wantsNativeMenu({ tagName: 'INPUT', type: 'checkbox' }), false, 'a checkbox gets our menu')
  eq(wantsNativeMenu({ tagName: 'BUTTON' }), false, 'a button gets our menu')
  eq(wantsNativeMenu(null), false, 'no target gets our menu')

  // placeMenu: opens to the end of the point and downwards, flips when it does not fit, never leaves the screen
  const box = { width: 200, height: 240, viewW: 1000, viewH: 800 }
  eq(placeMenu({ ...box, x: 100, y: 100 }), { left: 100, top: 100 }, 'room everywhere: the menu starts at the point')
  eq(placeMenu({ ...box, x: 900, y: 100 }), { left: 700, top: 100 }, 'no room to the right: the menu opens to the left of the point')
  eq(placeMenu({ ...box, x: 100, y: 700 }), { left: 100, top: 460 }, 'no room below: the menu opens above the point')
  eq(placeMenu({ ...box, x: 100, y: 100, rtl: true }), { left: 100, top: 100 }, 'right to left with no room on the left: the menu flips to the right of the point')
  eq(placeMenu({ ...box, x: 600, y: 100, rtl: true }), { left: 400, top: 100 }, 'right to left: the menu opens to the left of the point')
  eq(placeMenu({ width: 200, height: 900, viewW: 1000, viewH: 800, x: 100, y: 400 }), { left: 100, top: 8 }, 'a menu taller than the screen starts 8 px from the top')
  eq(placeMenu({ width: 300, height: 100, viewW: 320, viewH: 800, x: 160, y: 100 }), { left: 12, top: 100 }, 'on a narrow screen the menu is kept inside')
}

if (failures.length) {
  console.error(failures.map((f) => `  ✗ ${f}`).join('\n'))
  process.exit(1)
}
console.log('context menu logic: the opening keys, text fields that keep the browser menu, and placement at the point')
