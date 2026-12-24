/* Pance · Page structure — Stack, Heading, List, Icon, PageHeader, PageLayout (DDR-DS-040)
   The layout pieces that the page templates are built from. The templates themselves are recipes
   on the docs site and in llms.txt, not components: copy one and change what you need. */
import { createElement, type HTMLAttributes, type ReactNode } from 'react'
import type { IconProps, IconType } from '../icons'
import { Breadcrumb, type BreadcrumbItem } from './navigation'
import { SkipLink } from './utility'
import { warnDev } from './shared'

/* ── Stack ─────────────────────────────────────────────────────────────── */
const GAP = { 0: 'gap-0', 1: 'gap-1', 2: 'gap-2', 3: 'gap-3', 4: 'gap-4', 5: 'gap-5', 6: 'gap-6', 8: 'gap-8', 10: 'gap-10', 12: 'gap-12' } as const
const ALIGN = { start: 'items-start', center: 'items-center', end: 'items-end', stretch: 'items-stretch', baseline: 'items-baseline' } as const
const JUSTIFY = { start: 'justify-start', center: 'justify-center', end: 'justify-end', between: 'justify-between' } as const
/** Steps of the spacing scale (`--pance-space-*`); 4 is 16 px. */
export type StackGap = keyof typeof GAP

/** Lays out its children in a column or a row with a gap from the spacing scale. It adds no meaning:
 *  pick `as` when the group is a list, a section or a form. */
export function Stack({
  direction = 'vertical', gap = 4, align, justify, wrap = false, as = 'div', className = '', children, ...rest
}: {
  direction?: 'vertical' | 'horizontal'
  /** Step of the spacing scale between children. */
  gap?: StackGap
  /** Cross-axis alignment. Defaults to stretch in a column and to the start in a row. */
  align?: keyof typeof ALIGN
  justify?: keyof typeof JUSTIFY
  /** Let a row wrap onto more lines when it runs out of room. */
  wrap?: boolean
  as?: 'div' | 'section' | 'ul' | 'ol' | 'nav' | 'form' | 'span'
  className?: string
  children?: ReactNode
} & Omit<HTMLAttributes<HTMLElement>, 'className' | 'children'>) {
  const cls = ['flex', direction === 'horizontal' ? 'flex-row' : 'flex-col', GAP[gap], align && ALIGN[align], justify && JUSTIFY[justify], wrap && 'flex-wrap', as === 'ul' || as === 'ol' ? 'm-0 list-none p-0' : '', className]
  return createElement(as, { ...rest, className: cls.filter(Boolean).join(' ') }, children)
}

/* ── Heading ───────────────────────────────────────────────────────────── */
const SIZE = {
  display: 'font-display text-5xl font-extrabold leading-none tracking-tight',
  h1: 'font-display text-3xl font-extrabold leading-tight tracking-tight',
  h2: 'font-display text-2xl font-bold leading-snug tracking-tight',
  h3: 'font-display text-xl font-bold leading-snug',
  h4: 'font-display text-base font-bold leading-normal',
} as const
export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6
export type HeadingSize = keyof typeof SIZE
const sizeFor = (level: HeadingLevel): HeadingSize => (level === 1 ? 'h1' : level === 2 ? 'h2' : level === 3 ? 'h3' : 'h4')

/** A heading whose level (what screen readers and the outline use) is set apart from its size (what people see). */
export function Heading({
  level, size, id, className = '', children,
}: {
  /** The heading level in the page outline: one h1 per page, then no skipped levels. */
  level: HeadingLevel
  /** The look. Defaults to the size of the level (h4 for levels 4 to 6). */
  size?: HeadingSize
  id?: string
  className?: string
  children: ReactNode
}) {
  const s = size ?? sizeFor(level)
  return createElement(`h${level}`, { id, 'data-pance-heading': s, className: `m-0 text-ink ${SIZE[s]} ${className}`.trim() }, children)
}

/* ── List ──────────────────────────────────────────────────────────────── */
const LIST = {
  plain: 'm-0 flex flex-col gap-1 ps-5 text-sm leading-relaxed text-ink-soft',
  divided: 'm-0 list-none divide-y divide-line-soft p-0 text-sm text-ink [&>li]:py-3 [&>li:first-child]:pt-0 [&>li:last-child]:pb-0',
} as const

/** A native list. `plain` keeps the bullets or numbers; `divided` drops them and puts a rule between items. */
export function List({
  ordered = false, variant = 'plain', className = '', children,
}: {
  /** Render an `ol`, for steps or rankings where the order matters. */
  ordered?: boolean
  variant?: keyof typeof LIST
  className?: string
  children: ReactNode
}) {
  const marker = variant === 'plain' ? (ordered ? 'list-decimal' : 'list-disc') : ''
  // A list without markers loses its list role in some screen readers, so the divided one says it again.
  return createElement(ordered ? 'ol' : 'ul', { 'data-pance-list': variant, role: variant === 'divided' ? 'list' : undefined, className: `${LIST[variant]} ${marker} ${className}`.replace(/\s+/g, ' ').trim() }, children)
}

/** One item of a `List`. */
export function ListItem({ className = '', children }: { className?: string; children: ReactNode }) {
  return <li className={className || undefined}>{children}</li>
}

/* ── Icon ──────────────────────────────────────────────────────────────── */
const ICON = { sm: 'size-4', md: 'size-5', lg: 'size-6' } as const

/** One of the Pance icon aliases at a size of the scale. Decorative unless it has a `label`. */
export function Icon({
  icon, size = 'md', label, weight, className = '',
}: {
  /** An icon alias from `@pance/react`, such as `IconInfo`. */
  icon: IconType
  size?: keyof typeof ICON
  /** Give it a name only when the icon carries meaning that no text next to it gives; it is then an image. */
  label?: string
  weight?: IconProps['weight']
  className?: string
}) {
  const props: Record<string, unknown> = { weight, focusable: 'false', 'data-pance-icon': size, className: `shrink-0 ${ICON[size]} ${className}`.trim() }
  if (label) Object.assign(props, { role: 'img', 'aria-label': label })
  else props['aria-hidden'] = true
  return createElement(icon, props)
}

/* ── PageHeader ────────────────────────────────────────────────────────── */
/** The top of a page: breadcrumbs, the page's one h1, a line on what the page is for, and its actions. */
export function PageHeader({
  title, description, breadcrumbs, actions, headingLevel = 1, className = '',
}: {
  title: ReactNode
  description?: ReactNode
  breadcrumbs?: BreadcrumbItem[]
  /** Buttons for the whole page, most important last. They move under the title when there is no room. */
  actions?: ReactNode
  /** 1 on a page of its own. Use 2 only when the header sits under a heading the app already shows. */
  headingLevel?: 1 | 2
  className?: string
}) {
  return (
    <div data-pance-page-header="" className={`flex flex-col gap-2 ${className}`.trim()}>
      {breadcrumbs?.length ? <Breadcrumb items={breadcrumbs} /> : null}
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 flex-1 basis-64">
          <Heading level={headingLevel} size="h1">{title}</Heading>
          {description && <p className="mt-1 max-w-prose text-sm text-ink-muted">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  )
}

/* ── PageLayout ────────────────────────────────────────────────────────── */
/** The regions of a page, each its own landmark: header (banner), main, an optional named pane
 *  (complementary) and footer (contentinfo). On narrow screens the pane follows the main content. */
export function PageLayout({
  header, children, pane, paneLabel, footer, mainId = 'main', skipLink = true, className = '',
}: {
  /** Usually a `PageHeader`. Rendered in a `header` element, the page's banner. */
  header?: ReactNode
  /** The main content, in a `main` element. */
  children: ReactNode
  /** Secondary content beside the main content on wide screens, such as filters or related details. */
  pane?: ReactNode
  /** Name of the pane's landmark, such as "Filters". Required with a pane. */
  paneLabel?: string
  footer?: ReactNode
  /** Id of the main element, which the skip link points at. */
  mainId?: string
  /** Render a skip link to the main content first. Turn it off only when the app already has one. */
  skipLink?: boolean
  className?: string
}) {
  if (pane && !paneLabel) warnDev('page-layout-pane', 'PageLayout: give the pane a paneLabel, so its landmark has a name.')
  const span = pane ? 'lg:col-span-2' : ''
  return (
    <div data-pance-page-layout="" className={`mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 px-5 py-6 sm:px-8 sm:py-8 ${pane ? 'lg:grid-cols-[minmax(0,1fr)_18rem]' : ''} ${className}`.replace(/\s+/g, ' ').trim()}>
      {skipLink && <SkipLink href={`#${mainId}`} />}
      {header && <header className={span || undefined}>{header}</header>}
      <main id={mainId} tabIndex={-1} className="min-w-0 outline-none">{children}</main>
      {pane && <aside aria-label={paneLabel} className="min-w-0">{pane}</aside>}
      {footer && <footer className={`border-t border-line-soft pt-4 text-xs text-ink-muted ${span}`.trim()}>{footer}</footer>}
    </div>
  )
}
