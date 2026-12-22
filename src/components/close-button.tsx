/* Pance · CloseButton (DDR-DS-038) — the × that closes a dialog or dismisses a message.
   It is always type="button", so it never submits a form, it is always named, and its
   target is at least 24 px (WCAG 2.5.8). Modal, Drawer, Alert, Toast, NotificationCenter
   and SearchField use it. */
import { type MouseEvent } from 'react'
import { useLabels } from './labels'
import { IconX } from '../icons'
import { focus } from './shared'

export function CloseButton({
  label,
  size = 'md',
  tone = 'default',
  onClick,
  tabIndex,
  className = '',
}: {
  /** Accessible name. Defaults to the built-in "Close" text; for a dismissal, name what goes away: "Dismiss Saved". */
  label?: string
  /** `sm` (24 px) for messages and fields, `md` (32 px) for dialogs and drawers. */
  size?: 'sm' | 'md'
  /** `inherit` takes the text colour of the surface it sits on, for solid alerts. */
  tone?: 'default' | 'inherit'
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void
  /** Pass -1 to keep it out of the Tab order when a key does the same (SearchField clears with Escape). */
  tabIndex?: number
  /** Position and margins, e.g. "-m-1". */
  className?: string
}) {
  const tt = useLabels()
  const box = size === 'sm' ? 'size-6' : 'size-8'
  const icon = size === 'sm' ? 'size-4' : 'size-5'
  const color = tone === 'inherit' ? 'text-current opacity-80 hover:bg-current/15 hover:opacity-100' : 'text-ink-muted hover:bg-ground hover:text-ink'
  return (
    <button
      type="button"
      data-pance-close=""
      aria-label={label ?? tt.close}
      tabIndex={tabIndex}
      onClick={onClick}
      className={`${focus} inline-grid shrink-0 place-items-center rounded-lg transition-colors ${box} ${color} ${className}`}
    >
      <IconX aria-hidden="true" className={icon} />
    </button>
  )
}
