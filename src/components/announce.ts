/* Pance · announcer (DDR-DS-038) — one pair of live regions for messages that only screen readers need,
   such as "3 results" or "Search cleared". It is created on first use, outside the page's layout, so it
   needs no provider and works with server rendering (nothing happens until the browser calls it). */
import { useEffect } from 'react'

export type Politeness = 'polite' | 'assertive'

let host: HTMLElement | null = null
const timers: Partial<Record<Politeness, ReturnType<typeof setTimeout>>> = {}

function region(politeness: Politeness): HTMLElement | null {
  if (typeof document === 'undefined') return null
  if (!host || !host.isConnected) {
    host = document.createElement('div')
    host.setAttribute('data-pance-announcer', '')
    Object.assign(host.style, { position: 'absolute', width: '1px', height: '1px', padding: '0', margin: '-1px', overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: '0' })
    for (const p of ['polite', 'assertive'] as const) {
      const r = document.createElement('div')
      r.setAttribute('aria-live', p)
      r.setAttribute('aria-atomic', 'true')
      r.setAttribute('data-politeness', p)
      host.appendChild(r)
    }
    document.body.appendChild(host)
  }
  return host.querySelector<HTMLElement>(`[data-politeness="${politeness}"]`)
}

/** Says `message` to screen readers. `polite` waits for a pause; `assertive` interrupts, for errors only.
 *  The same message said twice is read twice. */
export function announce(message: string, politeness: Politeness = 'polite') {
  const r = region(politeness)
  if (!r) return
  r.textContent = ''
  clearTimeout(timers[politeness])
  timers[politeness] = setTimeout(() => { r.textContent = message }, 100)
}

/** Returns `announce`, and creates the live regions when the component mounts, so the first message is heard. */
export function useAnnounce() {
  useEffect(() => { region('polite') }, [])
  return announce
}
