/* Pance · built-in strings.
   Components never import an i18n library or a router. Their few built-in
   strings ("Close", "Remove"…) come from this context, in English by default.
   Translate them once at the root of your app:

     <PanceProvider labels={{ close: 'Cerrar', remove: 'Quitar' }}>…</PanceProvider>
*/
import { createContext, useContext, useMemo, type ReactNode } from 'react'

export type PanceLabels = {
  close: string
  dismiss: string
  remove: string
  removeFile: string
  moreActions: string
  breadcrumb: string
  showFullPath: string
  showPassword: string
  /** NumberField stepper buttons. */
  increase: string
  decrease: string
  optional: string
  clickToUpload: string
  orDrag: string
  clickToEdit: string
  search: string
  addTag: string
  /** Empty-state text for Combobox; receives what the user typed. */
  noResults: (query: string) => string
  /* Metrics and data */
  /** Spoken delta, e.g. "Up 12.4 percent". */
  deltaUp: (value: string) => string
  deltaDown: (value: string) => string
  deltaFlat: string
  /** Spoken meaning of the delta, e.g. "better" or "worse", so colour is never the only signal. */
  deltaBetter: string
  deltaWorse: string
  trend: string
  noData: string
  loading: string
  failedToLoad: string
  retry: string
  vsPrevious: string
  current: string
  target: string
  /** "72% of goal" */
  ofGoal: (percent: string) => string
  low: string
  high: string
  total: string
  /* Table and pagination */
  selectAllRows: string
  selectRow: (name: string) => string
  sortBy: (column: string) => string
  rowsSelected: (count: number) => string
  noRows: string
  columns: string
  expandColumn: string
  expandRow: (name: string) => string
  collapseRow: (name: string) => string
  clearSearch: string
  /** Announced when a SearchField is cleared. */
  searchCleared: string
  pagination: string
  previousPage: string
  nextPage: string
  page: (n: number) => string
  /** "1–5 of 42" */
  range: (from: number, to: number, total: number) => string
  /* Charts */
  viewAsTable: string
  viewAsChart: string
  chartKeyboardHint: string
  /** What a chart says about itself before its values: how much it holds. */
  chartCategories: (count: number) => string
  chartHighest: (count: number, name: string) => string
  chartPolarity: (positive: number, negative: number) => string
  chartPoints: (count: number) => string
  chartAxes: (count: number) => string
  chartFlows: (nodes: number, flows: number, columns: number) => string
  chartRows: (count: number) => string
  /** "40% of the start": a funnel stage as a share of the first stage. */
  ofFirst: (percent: string) => string
  /** "25% of the previous stage" */
  ofPrevious: (percent: string) => string
  /** What comes into and goes out of a Sankey node, and the two ends of a flow in its table. */
  flowIn: string
  flowOut: string
  flowFrom: string
  flowTo: string
  meterStatusWarning: string
  /* Dialogs and notifications */
  cancel: string
  typeToConfirm: (text: string) => string
  notifications: string
  notificationsUnread: (count: number) => string
  markAllRead: string
  markRead: (title: string) => string
  dismissNotification: (title: string) => string
  noNotifications: string
  unread: string
  undo: string
  meterStatusDanger: string
  /* Dates */
  /** BCP 47 tag used to format month and weekday names (Intl). */
  locale: string
  /** 0 = Sunday … 6 = Saturday. */
  firstDayOfWeek: number
  previousMonth: string
  nextMonth: string
  chooseDate: string
  chooseDateRange: string
  today: string
  clearDate: string
  rangeStart: string
  rangeEnd: string
  calendarKeyboardHint: string
  /** Spoken value of a range picker, e.g. "Oct 1 to Oct 15". */
  rangeValue: (from: string, to: string) => string
  /* Links and theme */
  opensInNewTab: string
  theme: string
  themeLight: string
  themeDark: string
  themeSystem: string
  /** ThemeToggle's switch for high contrast (DDR-DS-032). */
  contrastMore: string
  /** SkipLink's default name. */
  skipToContent: string
  /* Command palette */
  /** CommandPalette's default name. */
  commandPalette: string
  /** Spoken result count, e.g. "3 results". */
  commandResults: (count: number) => string
  commandHintMove: string
  commandHintSelect: string
  commandHintClose: string
  /** Names screen readers say for drawn keys, e.g. { '⌘': 'Command', '⇧': 'Shift' }. */
  keyNames: Record<string, string>
  /** TreeView: a branch whose children failed to load. */
  treeLoadFailed: string
  /** Steps: what a finished or failed step adds to its name. */
  stepCompleted: string
  stepError: string
  /** PinInput: the name of the group and of each box. */
  pinCode: string
  pinDigit: (n: number, total: number) => string
  /** Avatar: the spoken meaning of the status dot. */
  statusOnline: string
  statusAway: string
  statusBusy: string
  statusOffline: string
}

export const defaultLabels: PanceLabels = {
  close: 'Close',
  dismiss: 'Dismiss',
  remove: 'Remove',
  removeFile: 'Remove file',
  moreActions: 'More actions',
  breadcrumb: 'Breadcrumb',
  showFullPath: 'Show full path',
  showPassword: 'Show password',
  increase: 'Increase',
  decrease: 'Decrease',
  optional: '(optional)',
  clickToUpload: 'Click to upload',
  orDrag: 'or drag and drop',
  clickToEdit: 'Click to edit',
  search: 'Search…',
  addTag: 'Add tag…',
  noResults: (query) => `No results for "${query}"`,
  deltaUp: (v) => `Up ${v}`,
  deltaDown: (v) => `Down ${v}`,
  deltaFlat: 'No change',
  deltaBetter: 'better',
  deltaWorse: 'worse',
  trend: 'Trend',
  noData: 'No data yet',
  loading: 'Loading',
  failedToLoad: 'Could not load',
  retry: 'Retry',
  vsPrevious: 'vs previous period',
  current: 'Current',
  target: 'Target',
  ofGoal: (p) => `${p} of goal`,
  low: 'Low',
  high: 'High',
  total: 'Total',
  selectAllRows: 'Select all rows',
  selectRow: (name) => `Select ${name}`,
  sortBy: (c) => `Sort by ${c}`,
  rowsSelected: (n) => `${n} selected`,
  noRows: 'No results',
  columns: 'Columns',
  expandColumn: 'Expand row',
  expandRow: (n) => `Show details for ${n}`,
  collapseRow: (n) => `Hide details for ${n}`,
  clearSearch: 'Clear search',
  searchCleared: 'Search cleared',
  pagination: 'Pagination',
  previousPage: 'Previous page',
  nextPage: 'Next page',
  page: (n) => `Page ${n}`,
  range: (a, b, t) => `${a}–${b} of ${t}`,
  viewAsTable: 'View as table',
  viewAsChart: 'View as chart',
  chartKeyboardHint: 'Use the arrow keys to move between data points.',
  chartCategories: (n) => `${n} categories`,
  chartHighest: (n, name) => `${n} items, highest ${name}`,
  chartPolarity: (up, down) => `${up} positive, ${down} negative`,
  chartPoints: (n) => `${n} points`,
  chartAxes: (n) => `${n} axes`,
  chartFlows: (nodes, flows, columns) => `${nodes} nodes, ${flows} flows, ${columns} columns`,
  chartRows: (n) => `${n} rows, by stage`,
  ofFirst: (p) => `${p} of the start`,
  ofPrevious: (p) => `${p} of the previous stage`,
  flowIn: 'In',
  flowOut: 'Out',
  flowFrom: 'From',
  flowTo: 'To',
  meterStatusWarning: 'Warning',
  cancel: 'Cancel',
  typeToConfirm: (t) => `Type ${t} to confirm`,
  notifications: 'Notifications',
  notificationsUnread: (n) => `Notifications, ${n} unread`,
  markAllRead: 'Mark all as read',
  markRead: (t) => `Mark "${t}" as read`,
  dismissNotification: (t) => `Dismiss "${t}"`,
  noNotifications: 'You are all caught up',
  unread: 'Unread',
  undo: 'Undo',
  meterStatusDanger: 'Critical',
  locale: 'en-US',
  firstDayOfWeek: 0,
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  chooseDate: 'Choose date',
  chooseDateRange: 'Choose date range',
  today: 'Today',
  clearDate: 'Clear',
  rangeStart: 'start of range',
  rangeEnd: 'end of range',
  calendarKeyboardHint: 'Use the arrow keys to move between days, Page Up and Page Down to change month.',
  rangeValue: (from, to) => `${from} to ${to}`,
  opensInNewTab: 'opens in a new tab',
  theme: 'Theme',
  themeLight: 'Light',
  themeDark: 'Dark',
  themeSystem: 'System',
  contrastMore: 'More contrast',
  skipToContent: 'Skip to content',
  commandPalette: 'Command palette',
  commandResults: (n) => (n === 1 ? '1 result' : `${n} results`),
  commandHintMove: 'to move',
  commandHintSelect: 'to choose',
  commandHintClose: 'to close',
  treeLoadFailed: 'Could not load the contents',
  stepCompleted: 'completed',
  stepError: 'has an error',
  pinCode: 'Verification code',
  pinDigit: (n, total) => `Digit ${n} of ${total}`,
  statusOnline: 'online',
  statusAway: 'away',
  statusBusy: 'busy',
  statusOffline: 'offline',
  keyNames: { '⌘': 'Command', '⇧': 'Shift', '⌥': 'Option', '⌃': 'Control', Ctrl: 'Control', Alt: 'Alt', Shift: 'Shift', '↵': 'Enter', Esc: 'Escape', '↑': 'Up', '↓': 'Down' },
}

const LabelsContext = createContext<PanceLabels>(defaultLabels)

/** Optional. Wrap your app to translate Pance's built-in strings. Unset keys fall back to English. */
export function PanceProvider({ labels, children }: { labels?: Partial<PanceLabels>; children: ReactNode }) {
  const value = useMemo(() => ({ ...defaultLabels, ...labels }), [labels])
  return <LabelsContext.Provider value={value}>{children}</LabelsContext.Provider>
}

export const useLabels = () => useContext(LabelsContext)
