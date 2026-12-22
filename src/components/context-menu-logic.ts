/* Pance · ContextMenu logic — framework-free, so tests/context-menu.mjs runs it without a browser.
   Which keys open the menu, which targets keep the browser's own menu, and where the menu lands. */

/** Shift+F10 and the Menu key open a context menu from the keyboard. F10 alone is the browser's menu bar. */
export function isContextMenuKey(e: { key: string; shiftKey: boolean }): boolean {
  return e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey)
}

const TEXT_INPUTS = new Set(['', 'text', 'search', 'email', 'url', 'tel', 'password', 'number'])

/** Text fields keep the browser's menu, so copy, paste and spelling still work there. */
export function wantsNativeMenu(target: { tagName?: string; type?: string; isContentEditable?: boolean } | null): boolean {
  if (!target) return false
  if (target.isContentEditable) return true
  const tag = (target.tagName ?? '').toUpperCase()
  if (tag === 'TEXTAREA') return true
  return tag === 'INPUT' && TEXT_INPUTS.has((target.type ?? '').toLowerCase())
}

export type MenuPlacement = { left: number; top: number }

/** Places a menu of `width`×`height` at the point (x, y), in viewport pixels. It opens towards the inline end and
 *  downwards, flips to the other side of the point when it does not fit, and never comes closer than `gutter`
 *  to the edge of the screen. */
export function placeMenu({ x, y, width, height, viewW, viewH, gutter = 8, rtl = false }: {
  x: number; y: number; width: number; height: number; viewW: number; viewH: number; gutter?: number; rtl?: boolean
}): MenuPlacement {
  const fitsRight = x + width <= viewW - gutter
  const fitsLeft = x - width >= gutter
  let left: number
  if (rtl) left = fitsLeft ? x - width : fitsRight ? x : viewW - gutter - width
  else left = fitsRight ? x : fitsLeft ? x - width : viewW - gutter - width
  left = Math.max(gutter, Math.min(left, viewW - gutter - width))
  let top = y + height <= viewH - gutter ? y : y - height >= gutter ? y - height : viewH - gutter - height
  top = Math.max(gutter, top)
  return { left, top }
}
