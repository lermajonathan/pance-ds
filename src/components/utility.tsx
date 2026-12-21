/* Pance · accessibility utilities.
   - SkipLink: the first stop for keyboard users, jumps past the header to the main content (WCAG 2.4.1)
   - VisuallyHidden: text that screen readers announce but the screen does not show */
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react'
import { focus } from './shared'
import { useLabels } from './labels'

/** Hidden until it receives keyboard focus. Put it first in the page and point it at the main landmark.
 *  Enter moves focus to the target, so the next Tab continues from the main content. */
export function SkipLink({
  href = '#main', children, className = '', onClick, ...rest
}: { href?: string; children?: ReactNode } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'children'>) {
  const tt = useLabels()
  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || !href.startsWith('#')) return
    const target = document.getElementById(decodeURIComponent(href.slice(1)))
    if (!target) return
    e.preventDefault()
    if (!target.hasAttribute('tabindex') && !target.matches('a[href], button, input, select, textarea')) target.setAttribute('tabindex', '-1')
    target.focus()
  }
  return (
    <a
      {...rest}
      href={href}
      onClick={go}
      className={`${focus} sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-ink focus:shadow-lg ${className}`}
    >
      {children ?? tt.skipToContent}
    </a>
  )
}

/** Keeps its content in the accessibility tree and off the screen. Use it for context that the layout
 *  already shows visually, never to hide content that sighted users need. */
export function VisuallyHidden({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`sr-only ${className}`.trim()}>{children}</span>
}
