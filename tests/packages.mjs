// Smoke test for the publishable packages, as a consumer would install them.
// 1. npm pack @pance/tokens and @pance/react  2. install both tarballs in a fresh project
// 3. server-render components, check the stylesheet and the token exports, and type-check a consumer file.
// Run after `pnpm build:packages`.
import { execSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pance-consumer-'))
const sh = (cmd, cwd = tmp) => execSync(cmd, { cwd, stdio: ['ignore', 'pipe', 'inherit'] }).toString().trim()
const checks = []
const check = (name, ok, detail = '') => { checks.push([ok ? '✓' : '✗', name, detail]); }

const tarballs = ['tokens', 'react'].map((p) => path.join(tmp, sh(`npm pack --silent --pack-destination ${tmp}`, path.join(root, 'packages', p)).split('\n').pop()))
fs.writeFileSync(path.join(tmp, 'package.json'), JSON.stringify({ name: 'consumer', private: true, type: 'module' }))
sh(`npm install --silent --no-audit --no-fund ${tarballs.join(' ')} react@19 react-dom@19 typescript@5 @types/react@19 @types/react-dom@19`)

// Server render
fs.writeFileSync(path.join(tmp, 'render.mjs'), `
import { createElement as h } from 'react'
import { renderToString } from 'react-dom/server'
import { Button, Badge, Field, Input, Modal, Tabs, PanceProvider, IconPlus, MetricCard, Delta, Sparkline, DataTable, Pagination, LineChart, BarChart, DonutChart, DatePicker, Calendar, RangeCalendar, ScatterChart, Meter, NotificationCenter, ConfirmDialog, Spinner, EmptyState, Link, ThemeToggle, ThemeProvider, themeInitScript, SkipLink, VisuallyHidden, CommandPalette, TreeView, ContextMenu, Slider, RangeSlider, SearchField, CloseButton, Fieldset, Label, useAnnounce, announce, FunnelChart, RadarChart, SankeyChart, StageBarChart, Stack, Heading, List, ListItem, Icon, IconInfo, PageHeader, PageLayout, Tooltip } from '@pance/react'
const html = renderToString(h(PanceProvider, { labels: { close: 'Cerrar' } },
  h(Field, { label: 'Name', hint: 'Help', required: true }, h(Input, { placeholder: 'x' })),
  h(Button, { severity: 'primary', Icon: IconPlus }, 'Create'),
  h(Badge, { severity: 'success', dot: true }, 'Flowing'),
  h(Tabs, { tabs: ['One', 'Two'], value: 'One', onChange() {}, label: 'Sections' }),
  h(Modal, { open: true, onClose() {}, title: 'Delete stream?' }, 'Body'),
  h(MetricCard, { label: 'Streams', value: '18,204', countTo: 18204, format: (n) => Math.round(n).toLocaleString('en-US') }),
  h(MetricCard, { label: 'Error rate', value: '0.42', unit: '%', delta: 18.6, upIsGood: false, trend: [4, 5, 6, 9] }),
  h(DataTable, { caption: 'Streams', columns: [{ key: 'name', header: 'Name', sortable: true }, { key: 'region', header: 'Region' }], rows: [{ name: 'checkout', region: 'us-east-1' }, { name: 'auth', region: 'eu-west-2' }], rowKey: (r) => r.name, rowLabel: (r) => r.name, selectable: true }),
  h(LineChart, { title: 'Throughput', labels: ['Jan', 'Feb', 'Mar'], series: [{ name: 'US', data: [1, 2, 3] }, { name: 'EU', data: [2, 2, 4] }] }),
  h(BarChart, { title: 'Events', labels: ['Q1', 'Q2'], series: [{ name: 'A', data: [3, 4] }, { name: 'B', data: [1, 2] }], mode: 'stacked' }),
  h(DonutChart, { title: 'Types', slices: [{ label: 'REST', value: 3 }, { label: 'gRPC', value: 1 }] }),
  h(DatePicker, { value: '2026-10-15', onChange() {}, label: 'Due' }),
  h(PanceProvider, { labels: { locale: 'es-CO', firstDayOfWeek: 1 } }, h(Calendar, { value: '2026-10-15', onChange() {} })),
  h(Spinner, { size: 'sm' }),
  h(EmptyState, { Icon: IconPlus, title: 'Nothing yet', description: 'Create one.', action: h(Button, null, 'New') }),
  h(Link, { href: 'https://example.com', external: true }, 'Docs'),
  h(ThemeProvider, null, h(ThemeToggle)),
  h(ScatterChart, { title: 'Latency vs throughput', xLabel: 'Throughput', yLabel: 'Latency', points: [{ label: 'a', x: 1, y: 2 }, { label: 'b', x: 3, y: 1 }] }),
  h(Meter, { label: 'Storage', value: 91, max: 100, unit: '%', severity: 'danger' }),
  h(NotificationCenter, { items: [{ id: '1', title: 'Deploy done', read: false, severity: 'success' }], onRead() {} }),
  h(ConfirmDialog, { open: true, onClose() {}, onConfirm() {}, title: 'Delete?', confirmLabel: 'Delete', requireText: 'checkout' }),
  h(DataTable, { caption: 'Events', columns: [{ key: 'name', header: 'Name' }, { key: 'region', header: 'Region' }], rows: [{ name: 'x', region: 'y' }], rowKey: (r) => r.name, rowLabel: (r) => r.name, renderExpanded: () => 'Detail', columnToggle: true }),
  h(RangeCalendar, { value: { start: '2026-10-05', end: '2026-10-08' }, onChange() {}, months: 2 }),
  h(SkipLink, { href: '#content' }),
  h(VisuallyHidden, null, 'Read by screen readers only'),
  h(PanceProvider, { labels: { skipToContent: 'Saltar al contenido' } }, h(SkipLink)),
  h(ThemeProvider, null, h(ThemeToggle, { showContrast: true })),
  h(TreeView, { label: 'Project files', defaultExpanded: ['src'], items: [
    { id: 'src', label: 'src', children: [{ id: 'button', label: 'button.tsx', meta: '8 KB' }, { id: 'site', label: 'site', children: [{ id: 'app', label: 'App.tsx' }] }] },
    { id: 'docs', label: 'docs', hasChildren: true },
  ] }),
  h(SearchField, { label: 'Search streams', defaultValue: 'checkout' }),
  h(SearchField, { label: 'Search the docs', landmark: true }),
  h(CloseButton, { onClick() {} }),
  h(CloseButton, { label: 'Dismiss Saved', size: 'sm', onClick() {} }),
  h(Fieldset, { legend: 'Shipping address', hint: 'Where we send the order', disabled: true }, h(Field, { label: 'Street' }, h(Input, {}))),
  h(Label, { htmlFor: 'theme-color', optional: true }, 'Theme colour'),
  h(Field, { label: 'Replicas', hint: 'One to five' }, h(Slider, { min: 1, max: 5, defaultValue: 3, showValue: true, marks: [1, 2, 3, 4, 5], format: (v) => v + ' replicas' })),
  h(RangeSlider, { value: 40, onChange() {}, label: 'Threshold', valueText: '40 percent' }),
  h(ContextMenu, { label: 'Actions for report.pdf', items: [{ label: 'Rename' }, { type: 'separator' }, { label: 'Delete', danger: true }] }, h('button', { type: 'button' }, 'report.pdf')),
  h(FunnelChart, { title: 'Trial conversion', stages: [{ label: 'Visits', value: 1000 }, { label: 'Sign-ups', value: 400 }, { label: 'Paid', value: 100 }] }),
  h(RadarChart, { title: 'System maturity', axes: ['Docs', 'Tokens', 'Tests'], series: [{ name: 'Now', values: [70, 80, 60] }, { name: 'Goal', values: [90, 90, 85] }], max: 100 }),
  h(SankeyChart, { title: 'How people pay', nodes: [{ id: 'org', label: 'Organic' }, { id: 'trial', label: 'Trial' }, { id: 'paid', label: 'Paid' }], links: [{ source: 'org', target: 'trial', value: 60 }, { source: 'trial', target: 'paid', value: 20 }] }),
  h(StageBarChart, { title: 'Where the time goes', stages: ['Design', 'Code'], rows: [{ label: 'Carbon', values: [1, 3] }] }),
  h(Stack, { direction: 'horizontal', gap: 3, align: 'center', wrap: true, 'data-test': 'stack' }, 'a', 'b'),
  h(Heading, { level: 2, size: 'h4' }, 'Small h2'),
  h(Heading, { level: 3 }, 'Default h3'),
  h(List, { variant: 'divided', ordered: true }, h(ListItem, null, 'One'), h(ListItem, null, 'Two')),
  h(Icon, { icon: IconInfo, size: 'lg' }),
  h(Icon, { icon: IconInfo, label: 'More information' }),
  h(PageLayout, {
    header: h(PageHeader, { title: 'Streams', description: 'Every stream in this workspace.', breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Streams' }], actions: h(Button, null, 'New stream') }),
    pane: 'Filters', paneLabel: 'Stream filters', footer: 'Footer text',
  }, 'Main content'),
  h(CommandPalette, { open: true, onOpenChange() {}, label: 'Search the docs', groups: [
    { label: 'Pages', items: [{ id: 'forms', label: 'Forms', onSelect() {} }, { id: 'tables', label: 'Tables', description: 'Components', onSelect() {} }] },
    { label: 'Actions', items: [{ id: 'dark', label: 'Dark theme', shortcut: ['⌘', '⇧', 'D'], onSelect() {} }] },
  ] }),
))
console.log(html)
console.log('INIT:' + themeInitScript())
console.log('ICONS:' + renderToString(h(ThemeProvider, null, h(ThemeToggle, { iconOnly: true }))))
console.log('TIPS:' + renderToString(h(Tooltip, { label: 'View', 'aria-expanded': true }, h(Button, null, 'View'))) + '|' + renderToString(h(Tooltip, { label: 'View', 'aria-expanded': false }, h(Button, null, 'View'))))
console.log('EXPORTS:' + typeof useAnnounce + ',' + typeof announce)
`)
const html = sh('node render.mjs')
check('components render on the server', html.includes('Create') && html.includes('role="tablist"'))
check('Field associates its label', /<label[^>]*for="([^"]+)"[\s\S]*<input[^>]*id="\1"/.test(html))
check('MetricCard speaks its delta', html.includes('Up 18.6%') && html.includes('worse'))
check('MetricCount counts up to the final value, which is already in the server render and read by screen readers', html.includes('<span aria-hidden="true">18,204</span><span class="sr-only">18,204</span>'))
check('DataTable renders a labelled, sortable table', html.includes('aria-sort="none"') && html.includes('role="checkbox"') && html.includes('scope="row"'))
check('Charts are focusable groups with a table alternative', html.includes('role="group"') && html.includes('View as table'))
check('DatePicker is a dialog button named by its label and value', html.includes('aria-haspopup="dialog"') && html.includes('Due: Oct 15, 2026'))
check('Calendar is a labelled grid with localised month names', html.includes('role="grid"') && html.includes('octubre de 2026') && html.includes('abbr="lunes"'))
check('RangeCalendar announces both ends of the range', html.includes('start of range') && html.includes('end of range') && html.includes('October 2026') && html.includes('November 2026'))
check('Spinner is a labelled status', html.includes('role="status"') && html.includes('>Loading<'))
check('EmptyState renders a heading', html.includes('<h3') && html.includes('Nothing yet'))
check('external Link is safe and announced', html.includes('rel="noopener noreferrer"') && html.includes('opens in a new tab'))
check('ThemeToggle renders a radio group', html.includes('aria-label="Theme"') && html.includes('Dark') && html.includes('System'))
check('ThemeToggle offers more contrast as a switch named by its visible text', /<span id="([^"]+)"[^>]*>More contrast<\/span>[\s\S]*?role="switch"[^>]*aria-labelledby="\1"/.test(html) || /role="switch"[^>]*aria-labelledby="([^"]+)"[\s\S]*?<span id="\1"[^>]*>More contrast<\/span>/.test(html))
const icons = html.match(/^ICONS:(.*)$/m)?.[1] ?? ''
check('ThemeToggle iconOnly shows no text and names every option', ['Light', 'Dark', 'System'].every((n) => new RegExp(`role="radio"[^>]*aria-label="${n}"[^>]*title="${n}"`).test(icons)) && icons.replace(/<[^>]+>/g, '').trim() === '')
const [tipOpen, tipClosed] = (html.match(/^TIPS:(.*)$/m)?.[1] ?? '|').split('|')
check('Tooltip stays hidden while the menu or popover it opens is showing', !tipOpen.includes('group-hover/tt:opacity-100') && tipClosed.includes('group-hover/tt:opacity-100'))
check('themeInitScript also restores the contrast choice before the first paint', /INIT:.*pance-contrast/.test(html) && /INIT:.*data-contrast/.test(html))
check('themeInitScript also restores density and brand before the first paint', /INIT:.*pance-density/.test(html) && /INIT:.*data-density/.test(html) && /INIT:.*pance-brand/.test(html) && /INIT:.*data-brand/.test(html))
check('themeInitScript is exported', /themeInitScript/.test(fs.readFileSync(path.join(tmp, 'node_modules/@pance/react/dist/index.js'), 'utf8')))
check('ScatterChart is a focusable group with a table alternative', html.includes('Latency vs throughput') && html.includes('View as table'))
check('Meter exposes role=meter with status text', html.includes('role="meter"') && html.includes('aria-valuetext="91% / 100%, Critical"'))
check('NotificationCenter bell announces unread count', html.includes('Notifications, 1 unread'))
check('ConfirmDialog asks for the phrase', html.includes('Type checkout to confirm') && html.includes('disabled'))
check('DataTable has expand and Columns controls', html.includes('Show details for x') && html.includes('>Columns<'))
check('PanceProvider translates built-in strings', html.includes('aria-label="Cerrar"'))
check('SkipLink points at the main content and has a default name', html.includes('href="#content"') && html.includes('>Skip to content</a>'))
check('SkipLink defaults to #main and takes a translated name', html.includes('href="#main"') && html.includes('>Saltar al contenido</a>'))
check('VisuallyHidden keeps its text for screen readers', /<span class="[^"]*sr-only[^"]*">Read by screen readers only<\/span>/.test(html))
// Start tags as attribute maps, so the CommandPalette checks do not depend on attribute order.
const startTags = [...html.matchAll(/<([a-z]+)((?:\s+[a-zA-Z-]+(?:="[^"]*")?)*)\s*\/?>/g)]
  .map(([, tag, attrs]) => ({ tag, ...Object.fromEntries([...attrs.matchAll(/([a-zA-Z-]+)(?:="([^"]*)")?/g)].map(([, k, v]) => [k, v ?? ''])) }))
const byId = (id) => startTags.find((t) => id && t.id === id)
const textAfterId = (id) => (id ? html.slice(html.indexOf(`id="${id}"`)).replace(/^[^>]*>/, '').split('<')[0] : '')
const palette = startTags.find((t) => t.role === 'dialog' && t['aria-label'] === 'Search the docs')
const combo = startTags.find((t) => t.role === 'combobox')
const paletteGroup = startTags.slice(startTags.indexOf(combo)).find((t) => t.role === 'group' && t['aria-labelledby'])
check('CommandPalette renders a named modal dialog', palette?.['aria-modal'] === 'true')
check('CommandPalette search field is a combobox that controls a listbox', combo?.['aria-expanded'] === 'true' && byId(combo?.['aria-controls'])?.role === 'listbox')
check('CommandPalette groups are named by their heading', textAfterId(paletteGroup?.['aria-labelledby']) === 'Pages')
check('CommandPalette makes the first option active', byId(combo?.['aria-activedescendant'])?.role === 'option' && byId(combo?.['aria-activedescendant'])?.['aria-selected'] === 'true')
check('CommandPalette speaks a shortcut by name and hides the drawn keys', html.includes('Command Shift D') && /aria-hidden="true"[^>]*>\s*<kbd/.test(html))
const tree = startTags.find((t) => t.role === 'tree')
const treeItems = startTags.filter((t) => t.role === 'treeitem')
const branchIds = new Set(['src', 'site', 'docs'])
check('TreeView renders a named tree', tree?.['aria-label'] === 'Project files')
check('TreeView shows the children of open branches only', treeItems.length === 4 && html.includes('button.tsx') && !html.includes('App.tsx'))
check('TreeView gives every node its level and position', treeItems.every((t) => t['aria-level'] && t['aria-setsize'] && t['aria-posinset']))
check('TreeView puts aria-expanded on branches only', treeItems.every((t) => (branchIds.has(t['data-tree-id']) ? ['true', 'false'].includes(t['aria-expanded']) : t['aria-expanded'] === undefined)))
check('TreeView has one Tab stop', treeItems.filter((t) => t.tabindex === '0').length === 1)
check('TreeView wraps the children of an open branch in a group', startTags.some((t) => t.role === 'group' && t.tag === 'ul'))
const searches = startTags.filter((t) => t.tag === 'input' && t.type === 'search')
check('SearchField renders a named search input', searches.some((t) => t['aria-label'] === 'Search streams' && t.value === 'checkout'))
check('SearchField shows a clear button out of the Tab order when it has text', startTags.some((t) => t.tag === 'button' && t.type === 'button' && t.tabindex === '-1' && t['aria-label'] === 'Clear search'))
check('SearchField adds a named search region only with landmark', startTags.filter((t) => t.role === 'search').length === 1 && startTags.some((t) => t.role === 'search' && t['aria-label'] === 'Search the docs'))
const closes = startTags.filter((t) => 'data-pance-close' in t)
// The render sits in PanceProvider with close: 'Cerrar', so the default name comes from the labels.
check('CloseButton is a named type="button" that takes its default name from the labels', closes.length >= 2 && closes.every((t) => t.tag === 'button' && t.type === 'button') && closes.some((t) => t['aria-label'] === 'Cerrar') && closes.some((t) => t['aria-label'] === 'Dismiss Saved'))
check('Fieldset is a native fieldset with its legend, described by its hint and disabled as a whole', startTags.some((t) => t.tag === 'fieldset' && 'disabled' in t && t['aria-describedby']) && /<legend[^>]*>Shipping address<\/legend>/.test(html))
check('Label is a label for its control, with the optional marker', startTags.some((t) => t.tag === 'label' && t.for === 'theme-color' && 'data-pance-label' in t) && html.includes('Theme colour'))
check('useAnnounce and announce are exported', html.includes('EXPORTS:function,function'))
const ranges = startTags.filter((t) => t.tag === 'input' && t.type === 'range')
check('Slider renders a native range input that speaks its value', ranges.some((t) => t.value === '3' && t.min === '1' && t.max === '5' && t['aria-valuetext'] === '3 replicas'))
check('Slider shows the value it speaks', /<output[^>]*>3 replicas<\/output>/.test(html))
check('Slider hides its marks from screen readers', startTags.some((t) => 'data-slider-marks' in t && t['aria-hidden'] === 'true') && html.includes('5 replicas'))
check('Slider in a Field takes its label and hint', ranges.some((t) => t.value === '3' && t.id && t['aria-describedby']))
check('RangeSlider still renders, now through Slider', ranges.some((t) => t['aria-label'] === 'Threshold' && t['aria-valuetext'] === '40 percent' && t.value === '40'))
const figs = startTags.filter((t) => t.tag === 'figure' && t['data-pance-chart'])
const groupAfter = (kind) => { const f = startTags.findIndex((t) => t.tag === 'figure' && t['data-pance-chart'] === kind); return f < 0 ? undefined : startTags.slice(f).find((t) => t.role === 'group' && t.tabindex === '0') }
check('FunnelChart, RadarChart, SankeyChart and StageBarChart render as named chart figures', ['funnel', 'radar', 'sankey', 'stage-bars'].every((k) => figs.some((t) => t['data-pance-chart'] === k)))
check('FunnelChart summarises the drop from the first stage to the last', /Trial conversion\. Visits 1K → Paid 100 \(10% of the start\)/.test(groupAfter('funnel')?.['aria-label'] ?? ''))
check('RadarChart names its axes and series in the summary', (groupAfter('radar')?.['aria-label'] ?? '').includes('3 axes') && (groupAfter('radar')?.['aria-label'] ?? '').includes('Now, Goal'))
check('SankeyChart summarises its nodes and flows', (groupAfter('sankey')?.['aria-label'] ?? '').includes('3 nodes') && (groupAfter('sankey')?.['aria-label'] ?? '').includes('2 flows'))
check('StageBarChart names its stages in the summary', (groupAfter('stage-bars')?.['aria-label'] ?? '').includes('Design, Code'))
check('ContextMenu renders its area and the content inside it', startTags.some((t) => 'data-pance-context' in t) && html.includes('report.pdf'))
check('ContextMenu renders no menu until it opens', !html.includes('Actions for report.pdf') && !startTags.some((t) => t.role === 'menu'))
const stack = startTags.find((t) => t['data-test'] === 'stack')
check('Stack lays out its children in a row with a gap from the spacing scale', !!stack && /\bflex\b/.test(stack.class) && /\bflex-row\b/.test(stack.class) && /\bgap-3\b/.test(stack.class) && /\bitems-center\b/.test(stack.class) && /\bflex-wrap\b/.test(stack.class))
check('Heading renders the level as the tag and the size as the look', /<h2[^>]*data-pance-heading="h4"[^>]*>Small h2<\/h2>/.test(html))
check('Heading takes the size of its level when no size is given', /<h3[^>]*data-pance-heading="h3"[^>]*>Default h3<\/h3>/.test(html))
check('List renders a native list with its items', /<ol[^>]*data-pance-list="divided"[^>]*><li[^>]*>One<\/li><li[^>]*>Two<\/li><\/ol>/.test(html))
const svgs = startTags.filter((t) => t.tag === 'svg' && 'data-pance-icon' in t)
check('Icon is hidden from screen readers by default', svgs.some((t) => t['aria-hidden'] === 'true' && t['data-pance-icon'] === 'lg'))
check('Icon with a label is an image named by it', svgs.some((t) => t.role === 'img' && t['aria-label'] === 'More information' && t['aria-hidden'] === undefined))
const layout = startTags.find((t) => 'data-pance-page-layout' in t)
const mainTag = startTags.find((t) => t.tag === 'main')
check('PageLayout renders header, main, a named aside and footer as landmarks', !!layout && startTags.some((t) => t.tag === 'header') && mainTag?.id === 'main' && startTags.some((t) => t.tag === 'aside' && t['aria-label'] === 'Stream filters') && startTags.some((t) => t.tag === 'footer'))
check('PageLayout puts the pane after the main content in the source order', html.indexOf('Main content') < html.indexOf('Filters'))
check('PageHeader renders one h1 with its description, breadcrumbs and actions', /<h1[^>]*>Streams<\/h1>/.test(html) && html.includes('Every stream in this workspace.') && html.includes('New stream') && startTags.some((t) => t.tag === 'nav' && t['aria-label']))
check('Modal is an accessible dialog', html.includes('role="dialog"') && html.includes('aria-modal="true"'))

// Stylesheets
const css = fs.readFileSync(path.join(tmp, 'node_modules/@pance/react/dist/styles.css'), 'utf8')
check('styles.css has component utilities', css.includes('.bg-primary-solid') && css.includes('--pance-button-size-md-height'))
check('styles.css has data-viz tokens and chart utilities', css.includes('--pance-color-dataviz-series-3') && css.includes('--pance-sparkline-width-md'))
check('styles.css has spinner and empty-state tokens', css.includes('--pance-spinner-size-md') && css.includes('--pance-empty-state-icon-box'))
check('styles.css has meter tokens', css.includes('--pance-meter-height') && css.includes('--pance-meter-color-danger'))
check('styles.css has calendar tokens', css.includes('--pance-calendar-day-size') && css.includes('--pance-calendar-selected-bg'))
check('styles.css has tokens and dark mode', css.includes('--pance-color-intent-primary-solid') && css.includes("data-theme"))
check('tailwind.css points Tailwind at the package', fs.readFileSync(path.join(tmp, 'node_modules/@pance/react/dist/tailwind.css'), 'utf8').includes('@source "./index.js"'))

// Tokens package
const tok = sh(`node -e "import('@pance/tokens').then(m => console.log(m.tokens.color.intent.primary.solid, m.default === m.tokens))"`)
check('@pance/tokens exports resolved values', /^#[0-9a-f]{6} true$/i.test(tok), tok)
for (const f of ['tokens.css', 'theme.css', 'tokens.json', 'json/semantic.json']) check(`@pance/tokens/${f} resolves`, fs.existsSync(path.join(tmp, 'node_modules/@pance/tokens/dist', f)))
const shippedCss = fs.readFileSync(path.join(tmp, 'node_modules/@pance/tokens/dist/tokens.css'), 'utf8')
check('@pance/tokens ships the brand and density modes (DDR-DS-041)', shippedCss.includes(":root[data-brand='indigo']") && shippedCss.includes("[data-density='compact']") && shippedCss.includes("[data-density='comfortable']"))

// Types, as a TypeScript consumer sees them
fs.writeFileSync(path.join(tmp, 'app.tsx'), `
import { Button, Field, Input, Select, type Severity, type PanceLabels } from '@pance/react'
import { tokens } from '@pance/tokens'
const s: Severity = 'danger'
const l: Partial<PanceLabels> = { close: 'Cerrar' }
export const App = () => (<Field label="Region"><Select label="Region" options={['a', 'b']} value="a" onChange={() => {}} /></Field>)
export const B = () => <Button severity={s}>{l.close}{tokens.color.intent.primary.solid}</Button>
// @ts-expect-error unknown severity must be rejected
export const C = () => <Button severity="purple">x</Button>
export const D = () => <Input inputSize="lg" />
`)
fs.writeFileSync(path.join(tmp, 'tsconfig.json'), JSON.stringify({ compilerOptions: { strict: true, jsx: 'react-jsx', module: 'esnext', moduleResolution: 'bundler', target: 'es2022', noEmit: true, skipLibCheck: false, types: [] }, files: ['app.tsx'] }))
let typeErr = ''
try { sh('npx tsc -p tsconfig.json') } catch (e) { typeErr = e.stdout?.toString() || String(e) }
check('types work for a TypeScript consumer', !typeErr, typeErr.slice(0, 400))

for (const c of checks) console.log(c.filter(Boolean).join('  '))
const failed = checks.filter((c) => c[0] === '✗').length
console.log(`\n${checks.length - failed}/${checks.length} package checks passed`)
fs.rmSync(tmp, { recursive: true, force: true })
process.exit(failed ? 1 : 0)
