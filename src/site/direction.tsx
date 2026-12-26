import { useSyncExternalStore } from 'react'
import { SegmentedControl } from '../components'
import { useI18n } from '../i18n'

/* Page direction switch for the docs (DDR-DS-031). Sets `dir` on <html> and remembers it.
   `?dir=rtl` in the address forces it, which is also how tests open a page right-to-left.
   The choice lives outside React, so the bars for wide and narrow screens always show the same one. */
type Dir = 'ltr' | 'rtl'
const KEY = 'pance-dir'

const initial = (): Dir => {
  try {
    const q = new URLSearchParams(window.location.search).get('dir')
    if (q === 'rtl' || q === 'ltr') return q
    return localStorage.getItem(KEY) === 'rtl' ? 'rtl' : 'ltr'
  } catch { return 'ltr' }
}

let dir = initial()
const listeners = new Set<() => void>()
const setDir = (next: Dir) => {
  dir = next
  document.documentElement.setAttribute('dir', dir)
  try { localStorage.setItem(KEY, dir) } catch { /* private mode: the choice just is not remembered */ }
  listeners.forEach((l) => l())
}
setDir(dir)

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
export const useDirection = () => useSyncExternalStore(subscribe, () => dir)

export function DirectionControl() {
  const { t } = useI18n()
  const value = useDirection()
  return (
    <div className="shrink-0" dir="ltr">
      <SegmentedControl<Dir> size="sm" label={t('shell.direction')} value={value} onChange={setDir} options={[{ value: 'ltr', label: 'LTR' }, { value: 'rtl', label: 'RTL' }]} />
    </div>
  )
}
